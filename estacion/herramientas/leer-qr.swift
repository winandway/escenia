// Lee los códigos QR de una imagen con el reconocimiento de la Mac (Vision), sin servicios de afuera.
// Sirve para comprobar que el QR de un video se escanea de verdad antes de entregarlo (C-QR-1).
// Uso: swift estacion/herramientas/leer-qr.swift <imagen.png|jpg> …  → una línea por código: archivo<TAB>contenido
import Foundation
import Vision
import AppKit

var halladosTotal = 0
for ruta in CommandLine.arguments.dropFirst() {
  guard let img = NSImage(contentsOfFile: ruta),
        let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    print("\(ruta)\tNO SE PUDO ABRIR"); continue
  }
  let pedido = VNDetectBarcodesRequest()
  pedido.symbologies = [.qr]
  try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([pedido])
  let codigos = (pedido.results ?? []).compactMap { $0.payloadStringValue }
  if codigos.isEmpty { print("\(ruta)\tSIN QR") }
  for c in codigos { print("\(ruta)\t\(c)"); halladosTotal += 1 }
}
exit(halladosTotal > 0 ? 0 : 1)
