import { FiCrop, FiFileText, FiFilm, FiGrid, FiMinimize2, FiRepeat, FiScissors, FiUser } from 'react-icons/fi'

export const TOOLS = [
  { id: 'compress', name: 'Image Compressor', icon: FiMinimize2, tag: 'Hit an exact size', text: 'Shrink photos by quality, or set a limit like 50 KB for online forms.', accepts: 'image' },
  { id: 'convert', name: 'Image Converter', icon: FiRepeat, tag: 'JPG · PNG · WebP', text: 'Change the format of many images in one go.', accepts: 'image' },
  { id: 'edit', name: 'Image Editor', icon: FiCrop, tag: 'Crop, resize, filter', text: 'Crop, rotate, flip, resize, adjust colours and add text.', accepts: 'image' },
  { id: 'pdf', name: 'PDF Toolkit', icon: FiFileText, tag: '4 tools in 1', text: 'Images to PDF, PDF to images, merge and extract pages.', accepts: 'pdf' },
  { id: 'video', name: 'Video Compressor', icon: FiFilm, tag: 'Outputs MP4', text: 'Make videos small enough to share, without uploading them.', accepts: 'video' },
  { id: 'passport', name: 'Passport & Signature', icon: FiUser, tag: 'For online forms', text: 'Make a photo or signature in the exact pixels and KB a form asks for.', accepts: 'image' },
  { id: 'bgremove', name: 'Background Remover', icon: FiScissors, tag: 'AI on your device', text: 'Cut out the background of a portrait, or fill it with a colour.', accepts: 'image' },
  { id: 'qr', name: 'QR Code Generator', icon: FiGrid, tag: 'Link · UPI · Wi-Fi', text: 'Create QR codes for links, WhatsApp, UPI payments and Wi-Fi.', accepts: null },
]

export function kindOf(file) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf'
  if (file.type.startsWith('video/') || /\.(mp4|mov|mkv|webm|avi)$/i.test(file.name)) return 'video'
  if (file.type.startsWith('image/')) return 'image'
  return null
}
