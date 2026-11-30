// Hace un código QR en PNG con la propia Mac (CoreImage, sin costo): módulos negros nítidos sobre
// blanco, con su margen. Se comprueba siempre después con leer-qr.swift (C-QR-1).
// Uso: swift hacer-qr.swift "https://..." salida.png [lado_en_puntos=1000] [nivel=M]
import CoreImage
import CoreImage.CIFilterBuiltins
import Foundation
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count >= 3 else {
  FileHandle.standardError.write("Uso: swift hacer-qr.swift texto salida.png [lado] [nivel L|M|Q|H]\n".data(using: .utf8)!)
  exit(1)
}
let lado = args.count > 3 ? Int(args[3]) ?? 1000 : 1000
let nivel = args.count > 4 ? args[4] : "M"
let filtro = CIFilter.qrCodeGenerator()
filtro.message = Data(args[1].utf8)
filtro.correctionLevel = nivel
guard let base = filtro.outputImage else { exit(2) }
// Margen de 4 módulos (lo que pide la norma) y escala entera para que los bordes queden nítidos.
let modulos = Int(base.extent.width)
let total = modulos + 8
let escala = max(1, lado / total)
let conMargen = base.transformed(by: CGAffineTransform(translationX: 4, y: 4))
  .composited(over: CIImage(color: .white).cropped(to: CGRect(x: 0, y: 0, width: total, height: total)))
let grande = conMargen.samplingNearest().transformed(by: CGAffineTransform(scaleX: CGFloat(escala), y: CGFloat(escala)))
let ctx = CIContext()
guard let cg = ctx.createCGImage(grande, from: grande.extent) else { exit(3) }
let url = URL(fileURLWithPath: args[2])
guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { exit(4) }
CGImageDestinationAddImage(dest, cg, nil)
CGImageDestinationFinalize(dest)
print("\(modulos) módulos · \(total * escala) px")
