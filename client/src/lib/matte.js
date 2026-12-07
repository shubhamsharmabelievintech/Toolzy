// Removes the background of a portrait using the MODNet model, on this device.
import * as ort from 'onnxruntime-web/wasm'
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'
import { toCanvas } from './image.js'

ort.env.wasm.wasmPaths = { wasm: wasmUrl }
ort.env.wasm.numThreads = 1

let session

function loadModel() {
  session ??= ort.InferenceSession.create('/models/modnet.onnx').catch((err) => {
    session = undefined
    console.error(err)
    throw new Error('Could not load the background removal model. Check your connection and try again.')
  })
  return session
}

// Returns a canvas of the same picture with a transparent background.
export async function removeBackground(source) {
  const model = await loadModel()

  // The model wants the short side near 512 px and both sides divisible by 32.
  const ratio = Math.min(512 / Math.min(source.width, source.height), 1024 / Math.max(source.width, source.height))
  const round = (v) => Math.max(32, Math.round((v * ratio) / 32) * 32)
  const width = round(source.width)
  const height = round(source.height)

  const small = toCanvas(source, width, height, '#fff')
  const { data } = small.getContext('2d').getImageData(0, 0, width, height)
  const area = width * height
  const input = new Float32Array(area * 3)
  for (let i = 0; i < area; i++) {
    for (let c = 0; c < 3; c++) input[c * area + i] = data[i * 4 + c] / 127.5 - 1
  }

  const outputs = await model.run({ [model.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, height, width]) })
  const alpha = outputs[model.outputNames[0]].data

  const mask = new ImageData(width, height)
  for (let i = 0; i < area; i++) mask.data[i * 4 + 3] = Math.round(alpha[i] * 255)
  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = width
  maskCanvas.height = height
  maskCanvas.getContext('2d').putImageData(mask, 0, 0)

  const limit = Math.min(1, 4096 / Math.max(source.width, source.height))
  const result = toCanvas(source, source.width * limit, source.height * limit)
  const ctx = result.getContext('2d')
  ctx.globalCompositeOperation = 'destination-in'
  ctx.drawImage(maskCanvas, 0, 0, result.width, result.height)
  ctx.globalCompositeOperation = 'source-over'
  return result
}

// Lets the browser paint a "working" message before the heavy calculation.
export const nextPaint = () => new Promise((resolve) => setTimeout(resolve, 50))
