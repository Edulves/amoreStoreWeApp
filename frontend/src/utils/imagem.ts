export interface FotoReduzida {
  arquivo: Blob
  miniatura: Blob
}

/** Erro com mensagem pronta para mostrar na tela. */
export class ErroImagem extends Error {}

/** Reduz a foto e gera a miniatura no navegador: a foto do celular, de vários MB, sai com cerca de 200 KB. */
export async function reduzirFoto(arquivo: File): Promise<FotoReduzida> {
  let imagem: ImageBitmap
  try {
    imagem = await createImageBitmap(arquivo) // já aplica a rotação gravada pela câmera
  } catch {
    throw new ErroImagem(`Não foi possível abrir "${arquivo.name}". Use uma foto PNG, JPG ou WebP.`)
  }
  try {
    return { arquivo: await desenhar(imagem, 1200, 0.82), miniatura: await desenhar(imagem, 320, 0.75) }
  } finally {
    imagem.close()
  }
}

function desenhar(imagem: ImageBitmap, ladoMaximo: number, qualidade: number): Promise<Blob> {
  const escala = Math.min(1, ladoMaximo / Math.max(imagem.width, imagem.height))
  const tela = document.createElement('canvas')
  tela.width = Math.max(1, Math.round(imagem.width * escala))
  tela.height = Math.max(1, Math.round(imagem.height * escala))
  const contexto = tela.getContext('2d')!
  contexto.fillStyle = '#fff' // JPG não tem transparência; sem isto o fundo ficaria preto
  contexto.fillRect(0, 0, tela.width, tela.height)
  contexto.imageSmoothingQuality = 'high'
  contexto.drawImage(imagem, 0, 0, tela.width, tela.height)
  return new Promise((resolver, rejeitar) =>
    tela.toBlob(
      (blob) => (blob ? resolver(blob) : rejeitar(new ErroImagem('Não foi possível reduzir a foto.'))),
      'image/jpeg',
      qualidade,
    ),
  )
}
