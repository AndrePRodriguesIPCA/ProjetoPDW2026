import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { FilesetResolver, FaceLandmarker, HandLandmarker } from '@mediapipe/tasks-vision'

import { obterControlos, obterRotacaoCabeca, TOLERANCIA_VERTICAL_MAOS } from '../controlosCamera.js'

const pacote = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21'
const modelos = 'https://storage.googleapis.com/mediapipe-models'

export default function Treino() {
  const videoRef = useRef(null)
  const temporizadorCalibracao = useRef(null)
  const leituraRef = useRef(null)
  const calibracaoRef = useRef(null)
  const treinoRef = useRef({ altura: 100, posicao: 0 })
  const [treino, setTreino] = useState({
    altura: 100, posicao: 0, horizontal: 0, vertical: 0, rosto: 0, maos: 0, alturaNariz: null,
  })
  const [calibrado, setCalibrado] = useState(false)
  const [mensagemCalibracao, setMensagemCalibracao] = useState('')

  function prepararCalibracao() {
    clearTimeout(temporizadorCalibracao.current)
    setMensagemCalibracao('A calibrar em 3 segundos. Olha em frente.')
    temporizadorCalibracao.current = setTimeout(calibrar, 3000)
  }

  function calibrar() {
    const leitura = leituraRef.current
    if (!leitura || leitura.rotacaoCabeca === null) {
      setMensagemCalibracao('Mostra o rosto à câmara para calibrar.')
      return
    }

    calibracaoRef.current = {
      rotacaoNeutra: leitura.rotacaoCabeca,
    }
    treinoRef.current = { altura: 100, posicao: 0 }
    setCalibrado(true)
    setMensagemCalibracao('')
  }

  const [mensagem, setMensagem] = useState('A pedir acesso à câmara…')

  useEffect(() => {
    const video = videoRef.current
    let ativo = true
    let camera
    let rosto
    let maos
    let frameId

    function limpar() {
      cancelAnimationFrame(frameId)
      camera?.getTracks().forEach((track) => track.stop())
      video.srcObject = null
      rosto?.close()
      maos?.close()
      rosto = undefined
      maos = undefined
    }

    async function iniciar() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true })
        if (!ativo) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        camera = stream
        video.srcObject = camera
        await video.play()
        if (!ativo) return

        setMensagem('A carregar os modelos…')
        const vision = await FilesetResolver.forVisionTasks(`${pacote}/wasm`)
        if (!ativo) return

        const detectorRosto = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `${modelos}/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
          },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFacialTransformationMatrixes: true,
        })
        if (!ativo) {
          detectorRosto.close()
          return
        }
        rosto = detectorRosto


        const detectorMaos = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `${modelos}/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          },
          runningMode: 'VIDEO',
          numHands: 2,
        })
        if (!ativo) {
          detectorMaos.close()
          return
        }
        maos = detectorMaos

        setMensagem('Câmara pronta')
        let ultimoTempo = -1
        let ultimaLeitura = null
        let rotacaoCabeca = null

        function detetar(tempo) {
          try {
            if (video.readyState >= 2 && video.currentTime !== ultimoTempo) {
              ultimoTempo = video.currentTime
              const segundos = ultimaLeitura === null
                ? 0
                : Math.min((tempo - ultimaLeitura) / 1000, 0.1)
              ultimaLeitura = tempo

              const resultado = rosto.detectForVideo(video, tempo)
              const rotacaoMedida = obterRotacaoCabeca(resultado.facialTransformationMatrixes[0])
              rotacaoCabeca = rotacaoMedida === null || rotacaoCabeca === null
                ? rotacaoMedida
                : rotacaoCabeca + (rotacaoMedida - rotacaoCabeca) * 0.25
              const maosVisiveis = maos.detectForVideo(video, tempo).landmarks
              const alturaNariz = resultado.faceLandmarks[0]?.[1]?.y ?? null
              leituraRef.current = { rotacaoCabeca }

              const { horizontal, vertical } = obterControlos({
                rotacaoCabeca,
                maos: maosVisiveis,
                alturaNariz,
                calibracao: calibracaoRef.current,
              })
              const estado = treinoRef.current
              estado.altura = Math.max(0, estado.altura + vertical * 10 * segundos)
              estado.posicao += horizontal * 10 * segundos
              setTreino({
                altura: Math.round(estado.altura),
                posicao: Math.round(estado.posicao),
                horizontal,
                vertical,
                rosto: rotacaoCabeca === null ? 0 : 1,
                maos: maosVisiveis.length,
                alturaNariz,
              })
            }
            frameId = requestAnimationFrame(detetar)
          } catch (erro) {
            limpar()
            leituraRef.current = null
            setTreino((estado) => ({ ...estado, horizontal: 0, vertical: 0, rosto: 0, maos: 0, alturaNariz: null }))
            setMensagem('A deteção da câmara foi interrompida.')
            console.error(erro)
          }
        }

        frameId = requestAnimationFrame(detetar)
      } catch (erro) {
        if (!ativo) return
        limpar()
        setMensagem(
          erro.name === 'NotAllowedError'
            ? 'Acesso à câmara negado.'
            : 'Não foi possível iniciar a câmara ou carregar os modelos.',
        )
        console.error(erro)
      }
    }

    iniciar()
    return () => {
      ativo = false
      clearTimeout(temporizadorCalibracao.current)
      limpar()
    }
  }, [])

  return (
    <main>
      <h1>Treino de controlos</h1>
      <p role="status">{mensagem}</p>
      <div style={{ position: 'relative', width: '100%', maxWidth: 480, overflow: 'hidden' }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{ display: 'block', width: '100%', transform: 'scaleX(-1)' }}
        />
        {treino.alturaNariz !== null && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              insetInline: 0,
              top: `${(treino.alturaNariz - TOLERANCIA_VERTICAL_MAOS) * 100}%`,
              height: `${TOLERANCIA_VERTICAL_MAOS * 200}%`,
              boxSizing: 'border-box',
              borderBlock: '2px solid #7ee8ff',
              background: 'rgba(25, 167, 193, 0.3)',
              display: 'grid',
              alignItems: 'center',
              justifyItems: 'start',
              pointerEvents: 'none',
            }}
          >
            <span style={{ background: '#073344', color: '#fff', padding: '2px 6px' }}>
              Neutro
            </span>
          </div>
        )}
      </div>
      <section aria-label="Leituras do treino">
        <p>Para calibrar, olha em frente.</p>
        <button type="button" onClick={prepararCalibracao}>
          {calibrado ? 'Recalibrar e reiniciar treino' : 'Calibrar controlos'}
        </button>
        {mensagemCalibracao && <p role="status">{mensagemCalibracao}</p>}
        <p>Altura: {treino.altura} m · {treino.vertical > 0 ? 'Cima' : treino.vertical < 0 ? 'Baixo' : 'Neutro'}</p>
        <p>Posição horizontal: {treino.posicao} m · {treino.horizontal > 0 ? 'Direita' : treino.horizontal < 0 ? 'Esquerda' : 'Neutro'}</p>
        <p>Vira a cabeça para guiar. Pulsos dentro da faixa azul ficam em neutro. Acima da faixa sobes e abaixo desces.</p>
        <p>Rostos: {treino.rosto} · Mãos: {treino.maos} · Força vertical: {Math.abs(treino.vertical)} / 2</p>
      </section>
      <Link to="/">Voltar ao menu</Link>
    </main>
  )
}









