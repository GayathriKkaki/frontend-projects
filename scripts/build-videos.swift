// Draws and encodes the clips for Video Streaming. Needs a Mac: npm run data:videos
//
// Each clip is encoded at three qualities and cut into two-second pieces (fragmented MP4).
// Every quality is cut at the same moments, so the player can switch between them.
import AVFoundation
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let seconds = 24.0
let segmentSeconds = 2.0
let fps = 24
let sampleRate = 44_100.0
let output = URL(fileURLWithPath: "public/media")

struct Quality { let height: Int; let width: Int; let bitrate: Int }
let qualities = [
  Quality(height: 240, width: 426, bitrate: 130_000),
  Quality(height: 480, width: 854, bitrate: 420_000),
  Quality(height: 720, width: 1280, bitrate: 1_000_000),
]

func color(_ hex: Int, _ alpha: CGFloat = 1) -> CGColor {
  CGColor(red: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255, blue: CGFloat(hex & 255) / 255, alpha: alpha)
}

func fillSky(_ c: CGContext, _ top: Int, _ bottom: Int) {
  let gradient = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [color(bottom), color(top)] as CFArray, locations: [0, 1])!
  c.drawLinearGradient(gradient, start: .zero, end: CGPoint(x: 0, y: 720), options: [])
}

func circle(_ c: CGContext, _ x: Double, _ y: Double, _ r: Double, _ fill: CGColor) {
  c.setFillColor(fill)
  c.fillEllipse(in: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2))
}

// Every scene is drawn on a 1280 by 720 canvas, with y going up.

func drawTide(_ c: CGContext, _ t: Double) {
  fillSky(c, 0x1B2A5B, 0xF59E6C)
  circle(c, 640, 400 - t * 5, 90, color(0xFFE3A8))
  for layer in 0..<5 {
    let base = 300.0 - Double(layer) * 62
    let path = CGMutablePath()
    path.move(to: CGPoint(x: 0, y: 0))
    for x in stride(from: 0.0, through: 1280, by: 16) {
      let phase: Double = x / (170 - Double(layer) * 14) + t * (0.6 + Double(layer) * 0.22)
      let y: Double = base + sin(phase) * (16 + Double(layer) * 5)
      path.addLine(to: CGPoint(x: x, y: y))
    }
    path.addLine(to: CGPoint(x: 1280, y: 0))
    path.closeSubpath()
    c.addPath(path)
    c.setFillColor(color([0x3C5C9A, 0x2F4C88, 0x243D74, 0x1A2E5E, 0x101F47][layer]))
    c.fillPath()
  }
  let boat = 200 + t * 36
  let lift = 246 + sin(boat / 142 + t * 1.04) * 20
  c.setFillColor(color(0x5B2333))
  c.addLines(between: [CGPoint(x: boat - 60, y: lift), CGPoint(x: boat + 60, y: lift), CGPoint(x: boat + 38, y: lift - 28), CGPoint(x: boat - 40, y: lift - 28)])
  c.fillPath()
  c.setFillColor(color(0xFFF4E0))
  c.addLines(between: [CGPoint(x: boat, y: lift + 8), CGPoint(x: boat, y: lift + 120), CGPoint(x: boat + 56, y: lift + 8)])
  c.fillPath()
}

func drawOrbit(_ c: CGContext, _ t: Double) {
  fillSky(c, 0x0A0B1E, 0x1C1740)
  for i in 0..<90 {
    let x = Double((i * 7919) % 1280), y = Double((i * 6131) % 720)
    circle(c, x, y, 1.2 + Double(i % 3) * 0.6, color(0xFFFFFF, 0.35 + 0.3 * abs(sin(t * 0.8 + Double(i)))))
  }
  circle(c, 640, 360, 64, color(0xFFC94D))
  let planets: [(Double, Double, Double, Int)] = [(130, 16, 1.2, 0xE8795A), (210, 26, 0.75, 0x5AB0E8), (310, 20, 0.5, 0x8FD694), (430, 38, 0.32, 0xC79BEA)]
  for (radius, size, speed, hex) in planets {
    c.setStrokeColor(color(0xFFFFFF, 0.16))
    c.setLineWidth(2)
    c.strokeEllipse(in: CGRect(x: 640 - radius, y: 360 - radius * 0.62, width: radius * 2, height: radius * 1.24))
    let angle = t * speed + radius
    circle(c, 640 + cos(angle) * radius, 360 + sin(angle) * radius * 0.62, size, color(hex))
  }
}

func drawTrain(_ c: CGContext, _ t: Double) {
  fillSky(c, 0x12203A, 0x3B5B7A)
  circle(c, 1050, 580, 46, color(0xF4F1DE))
  for layer in 0..<2 {
    let shift = t * (layer == 0 ? 30 : 75)
    for i in 0..<26 {
      let width = layer == 0 ? 90.0 : 130.0
      let x = (Double(i) * width - shift).truncatingRemainder(dividingBy: width * 26)
      let place = x < -width ? x + width * 26 : x
      let height = Double((i * 53) % 150) + (layer == 0 ? 260 : 170)
      c.setFillColor(color(layer == 0 ? 0x24405E : 0x182C45))
      c.fill(CGRect(x: place, y: 90, width: width - 8, height: height))
      c.setFillColor(color(0xFFD98A, layer == 0 ? 0.35 : 0.8))
      for row in 0..<4 where (i + row) % 3 != 0 {
        c.fill(CGRect(x: place + 20, y: 130 + Double(row) * 38, width: 16, height: 18))
        c.fill(CGRect(x: place + 54, y: 130 + Double(row) * 38, width: 16, height: 18))
      }
    }
  }
  c.setFillColor(color(0x0C1626))
  c.fill(CGRect(x: 0, y: 0, width: 1280, height: 92))
  for car in 0..<4 {
    let x = 90.0 + Double(car) * 280 + sin(t * 1.4) * 14
    let y = 100 + abs(sin(t * 7 + Double(car))) * 3
    c.setFillColor(color(0xD1495B))
    c.addPath(CGPath(roundedRect: CGRect(x: x, y: y, width: 268, height: 112), cornerWidth: 16, cornerHeight: 16, transform: nil))
    c.fillPath()
    c.setFillColor(color(0xFFE9B8))
    for window in 0..<4 { c.fill(CGRect(x: x + 22 + Double(window) * 60, y: y + 52, width: 42, height: 36)) }
  }
}

struct Scene { let id: String; let notes: [Double]; let draw: (CGContext, Double) -> Void }
let scenes = [
  Scene(id: "tide", notes: [220, 277.18, 329.63], draw: drawTide),
  Scene(id: "orbit", notes: [196, 246.94, 293.66], draw: drawOrbit),
  Scene(id: "night-train", notes: [174.61, 220, 261.63], draw: drawTrain),
]

func render(_ draw: (CGContext, Double) -> Void, at time: Double, into buffer: CVPixelBuffer) {
  CVPixelBufferLockBaseAddress(buffer, [])
  let width = CVPixelBufferGetWidth(buffer), height = CVPixelBufferGetHeight(buffer)
  let context = CGContext(
    data: CVPixelBufferGetBaseAddress(buffer), width: width, height: height, bitsPerComponent: 8,
    bytesPerRow: CVPixelBufferGetBytesPerRow(buffer), space: CGColorSpaceCreateDeviceRGB(),
    bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
  context.scaleBy(x: CGFloat(width) / 1280, y: CGFloat(height) / 720)
  draw(context, time)
  CVPixelBufferUnlockBaseAddress(buffer, [])
}

/// A quiet chord that swells and fades.
func audioSamples(notes: [Double], from start: Int, count: Int) -> CMSampleBuffer {
  var samples = [Int16](repeating: 0, count: count)
  for i in 0..<count {
    let t = Double(start + i) / sampleRate
    let fade = min(1, t / 1.5, max(0, (seconds - t) / 1.5))
    var chord = 0.0
    for (n, note) in notes.enumerated() {
      let swell: Double = 0.6 + 0.4 * sin(t * (0.5 + Double(n) * 0.23))
      chord += sin(2 * Double.pi * note * t) * swell
    }
    samples[i] = Int16(chord / Double(notes.count) * fade * 6000)
  }
  var description = AudioStreamBasicDescription(
    mSampleRate: sampleRate, mFormatID: kAudioFormatLinearPCM, mFormatFlags: kAudioFormatFlagIsSignedInteger | kAudioFormatFlagIsPacked,
    mBytesPerPacket: 2, mFramesPerPacket: 1, mBytesPerFrame: 2, mChannelsPerFrame: 1, mBitsPerChannel: 16, mReserved: 0)
  var format: CMAudioFormatDescription?
  CMAudioFormatDescriptionCreate(allocator: nil, asbd: &description, layoutSize: 0, layout: nil, magicCookieSize: 0, magicCookie: nil, extensions: nil, formatDescriptionOut: &format)
  var block: CMBlockBuffer?
  CMBlockBufferCreateWithMemoryBlock(allocator: nil, memoryBlock: nil, blockLength: count * 2, blockAllocator: nil, customBlockSource: nil, offsetToData: 0, dataLength: count * 2, flags: 0, blockBufferOut: &block)
  _ = samples.withUnsafeBytes { CMBlockBufferReplaceDataBytes(with: $0.baseAddress!, blockBuffer: block!, offsetIntoDestination: 0, dataLength: count * 2) }
  var sample: CMSampleBuffer?
  CMAudioSampleBufferCreateReadyWithPacketDescriptions(allocator: nil, dataBuffer: block!, formatDescription: format!, sampleCount: count, presentationTimeStamp: CMTime(value: CMTimeValue(start), timescale: CMTimeScale(sampleRate)), packetDescriptions: nil, sampleBufferOut: &sample)
  return sample!
}

final class SegmentSaver: NSObject, AVAssetWriterDelegate {
  let folder: URL
  var sizes: [Int] = []
  var initial = Data()
  init(folder: URL) { self.folder = folder }

  func assetWriter(_ writer: AVAssetWriter, didOutputSegmentData data: Data, segmentType: AVAssetSegmentType) {
    if segmentType == .initialization {
      initial = data
      try! data.write(to: folder.appendingPathComponent("init.mp4"))
    } else {
      try! data.write(to: folder.appendingPathComponent("\(sizes.count).m4s"))
      sizes.append(data.count)
    }
  }

  /// Reads the exact H.264 profile and level, which the browser asks for.
  var videoCodec: String {
    let at = initial.range(of: Data("avcC".utf8))!.upperBound
    return "avc1." + initial[(at + 1)...(at + 3)].map { String(format: "%02x", $0) }.joined()
  }
}

func encode(_ scene: Scene, _ quality: Quality) -> [String: Any] {
  let folder = output.appendingPathComponent("\(scene.id)/\(quality.height)")
  try! FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
  let writer = AVAssetWriter(contentType: .mpeg4Movie)
  let saver = SegmentSaver(folder: folder)
  writer.outputFileTypeProfile = .mpeg4AppleHLS
  writer.preferredOutputSegmentInterval = CMTime(seconds: segmentSeconds, preferredTimescale: 600)
  writer.initialSegmentStartTime = .zero
  writer.delegate = saver

  let video = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: quality.width, AVVideoHeightKey: quality.height,
    AVVideoCompressionPropertiesKey: [
      AVVideoAverageBitRateKey: quality.bitrate, AVVideoProfileLevelKey: AVVideoProfileLevelH264MainAutoLevel,
      AVVideoMaxKeyFrameIntervalKey: fps * Int(segmentSeconds), AVVideoAllowFrameReorderingKey: false,
    ],
  ])
  let audio = AVAssetWriterInput(mediaType: .audio, outputSettings: [
    AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: sampleRate, AVNumberOfChannelsKey: 1, AVEncoderBitRateKey: 48_000,
  ])
  let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: video, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: quality.width, kCVPixelBufferHeightKey as String: quality.height,
  ])
  writer.add(video)
  writer.add(audio)
  guard writer.startWriting() else { fatalError("\(String(describing: writer.error))") }
  writer.startSession(atSourceTime: .zero)

  let frames = Int(seconds) * fps
  for frame in 0..<frames {
    while !video.isReadyForMoreMediaData || !audio.isReadyForMoreMediaData { usleep(1000) }
    autoreleasepool {
      var buffer: CVPixelBuffer?
      CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
      render(scene.draw, at: Double(frame) / Double(fps), into: buffer!)
      adaptor.append(buffer!, withPresentationTime: CMTime(value: CMTimeValue(frame), timescale: CMTimeScale(fps)))
      let start = Int(Double(frame) * sampleRate / Double(fps))
      let end = Int(Double(frame + 1) * sampleRate / Double(fps))
      audio.append(audioSamples(notes: scene.notes, from: start, count: end - start))
    }
  }
  video.markAsFinished()
  audio.markAsFinished()
  let done = DispatchSemaphore(value: 0)
  writer.finishWriting { done.signal() }
  done.wait()
  guard writer.status == .completed else { fatalError("\(String(describing: writer.error))") }

  let codecs = "\(saver.videoCodec),mp4a.40.2"
  let count = saver.sizes.count
  // The last piece holds only the final moment of sound.
  let entries = (0..<count).map { "#EXTINF:\(Double($0) * segmentSeconds < seconds ? segmentSeconds : 0.05),\n\($0).m4s" }.joined(separator: "\n")
  let playlist = "#EXTM3U\n#EXT-X-VERSION:7\n#EXT-X-TARGETDURATION:\(Int(segmentSeconds))\n#EXT-X-PLAYLIST-TYPE:VOD\n#EXT-X-MAP:URI=\"init.mp4\"\n\(entries)\n#EXT-X-ENDLIST\n"
  try! playlist.write(to: folder.appendingPathComponent("index.m3u8"), atomically: true, encoding: .utf8)
  let peak = Int(Double(saver.sizes.max()!) * 8 / segmentSeconds)
  print(scene.id, quality.height, codecs, "\(count) pieces, peak \(peak) bit/s")
  return ["height": quality.height, "width": quality.width, "bitrate": peak, "codecs": codecs, "segments": count]
}

func savePoster(_ scene: Scene) {
  let context = CGContext(data: nil, width: 640, height: 360, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  context.scaleBy(x: 0.5, y: 0.5)
  scene.draw(context, 9)
  let file = output.appendingPathComponent("\(scene.id)/poster.jpg")
  let destination = CGImageDestinationCreateWithURL(file as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(destination, context.makeImage()!, [kCGImageDestinationLossyCompressionQuality: 0.82] as CFDictionary)
  CGImageDestinationFinalize(destination)
}

for scene in scenes {
  let encoded = qualities.map { encode(scene, $0) }
  savePoster(scene)
  let streams = encoded.map { "#EXT-X-STREAM-INF:BANDWIDTH=\($0["bitrate"]!),RESOLUTION=\($0["width"]!)x\($0["height"]!),CODECS=\"\($0["codecs"]!)\"\n\($0["height"]!)/index.m3u8" }
  try! ("#EXTM3U\n#EXT-X-VERSION:7\n" + streams.joined(separator: "\n") + "\n").write(to: output.appendingPathComponent("\(scene.id)/master.m3u8"), atomically: true, encoding: .utf8)
  let manifest: [String: Any] = ["duration": seconds, "segmentSeconds": segmentSeconds, "qualities": encoded]
  try! JSONSerialization.data(withJSONObject: manifest, options: [.prettyPrinted, .sortedKeys]).write(to: output.appendingPathComponent("\(scene.id)/manifest.json"))
}
