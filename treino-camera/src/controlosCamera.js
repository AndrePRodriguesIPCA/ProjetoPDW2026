export const TOLERANCIA_VERTICAL_MAOS = 0.175
const TOLERANCIA_ROTACAO_CABECA = 0.23

export function obterRotacaoCabeca(matriz) {
  if (matriz?.data?.length !== 16) return null

  const dados = matriz.data
  // A posição da translação em Z indica como a matriz foi armazenada.
  const porColunas = Math.abs(dados[14]) > Math.abs(dados[11])
  const frenteX = dados[porColunas ? 8 : 2]
  // A imagem da câmara está por espelhar. O X positivo aponta para a esquerda do jogador.
  return Math.atan2(-frenteX, dados[10])
}

// horizontal: -1 esquerda, 0 neutro, +1 direita.
// vertical: -2/-1 descer, 0 neutro, +1/+2 subir.
export function obterControlos({ rotacaoCabeca, maos, alturaNariz, calibracao }) {
  if (!calibracao) return { horizontal: 0, vertical: 0 }

  const desvioCabeca = rotacaoCabeca === null ? 0 : rotacaoCabeca - calibracao.rotacaoNeutra
  const horizontal = Math.abs(desvioCabeca) > TOLERANCIA_ROTACAO_CABECA ? Math.sign(desvioCabeca) : 0
  const vertical = alturaNariz === null ? 0 : maos.reduce((forca, mao) => {
    const desvioPulso = alturaNariz - mao[0].y
    return forca + (Math.abs(desvioPulso) > TOLERANCIA_VERTICAL_MAOS ? Math.sign(desvioPulso) : 0)
  }, 0)
  return { horizontal, vertical }
}

