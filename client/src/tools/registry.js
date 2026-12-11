import { FiGift, FiUsers, FiStar, FiActivity, FiAward, FiBarChart2, FiCoffee, FiDroplet, FiHeart, FiMaximize2, FiPieChart, FiTarget, FiWatch, FiWind, FiZap, FiCalendar, FiCreditCard, FiCrop, FiHome, FiPercent, FiRefreshCw, FiTag, FiTrendingUp, FiDivideCircle, FiFileText, FiFilm, FiGrid, FiMinimize2, FiRepeat, FiScissors, FiShoppingBag, FiUser } from 'react-icons/fi'

export const TOOLS = [
  { id: 'compress', name: 'Image Compressor', icon: FiMinimize2, tag: 'Hit an exact size', text: 'Shrink photos by quality, or set a limit like 50 KB for online forms.', accepts: 'image' },
  { id: 'convert', name: 'Image Converter', icon: FiRepeat, tag: 'JPG · PNG · WebP', text: 'Change the format of many images in one go.', accepts: 'image' },
  { id: 'edit', name: 'Image Editor', icon: FiCrop, tag: 'Crop, resize, filter', text: 'Crop, rotate, flip, resize, adjust colours and add text.', accepts: 'image' },
  { id: 'pdf', name: 'PDF Toolkit', icon: FiFileText, tag: '4 tools in 1', text: 'Images to PDF, PDF to images, merge and extract pages.', accepts: 'pdf' },
  { id: 'excel', name: 'Excel Converter', icon: FiRepeat, tag: 'XLS ↔ XLSX', text: 'Change old .xls files to .xlsx, or .xlsx to .xls.', accepts: 'excel' },
  { id: 'video', name: 'Video Compressor', icon: FiFilm, tag: 'Outputs MP4', text: 'Make videos small enough to share, without uploading them.', accepts: 'video' },
  { id: 'passport', name: 'Passport & Signature', icon: FiUser, tag: 'For online forms', text: 'Make a photo or signature in the exact pixels and KB a form asks for.', accepts: 'image' },
  { id: 'bgremove', name: 'Background Remover', icon: FiScissors, tag: 'AI on your device', text: 'Cut out the background of a portrait, or fill it with a colour.', accepts: 'image' },
  { id: 'qr', name: 'QR Code Generator', icon: FiGrid, tag: 'Link · UPI · Wi-Fi', text: 'Create QR codes for links, WhatsApp, UPI payments and Wi-Fi.', accepts: null },
  { id: 'invoice', name: 'GST Invoice Maker', icon: FiShoppingBag, tag: 'Your logo · PDF', text: 'Make a bill with your business logo, GST calculation and PDF download.', accepts: null },
  { id: 'certificate', name: 'Certificate Maker', icon: FiStar, tag: 'Single or bulk', text: 'Certificates with your logo and signatures, for one person or a whole list.', accepts: null },
  { id: 'biodata', name: 'Marriage Biodata', icon: FiUsers, tag: 'Hindi · English', text: 'A beautiful wedding biodata with your photo, in eight designs.', accepts: null },
  { id: 'invitation', name: 'Invitation Maker', icon: FiGift, tag: 'Wedding · Birthday', text: 'Invitation cards for weddings, engagements, birthdays and other programmes.', accepts: null },
  { id: 'idcard', name: 'ID Card Print', icon: FiCreditCard, tag: 'Front + back on A4', text: 'Put both sides of an ID card on one A4 page at real size.', accepts: 'image' },
  { id: 'gst', name: 'GST Calculator', icon: FiPercent, tag: 'Add or remove tax', text: 'Add or remove GST and see the CGST, SGST or IGST split.', accepts: null },
  { id: 'emi', name: 'EMI Calculator', icon: FiHome, tag: 'Loans', text: 'Monthly loan instalment, total interest and a yearly breakup.', accepts: null },
  { id: 'sip', name: 'SIP Calculator', icon: FiTrendingUp, tag: 'Estimate', text: 'Estimate what a monthly investment could grow to.', accepts: null },
  { id: 'age', name: 'Age Calculator', icon: FiCalendar, tag: 'Years, months, days', text: 'Exact age today or on any cut-off date.', accepts: null },
  { id: 'percentage', name: 'Percentage Calculator', icon: FiDivideCircle, tag: '3 ways', text: 'Percent of a value, share of a total and percent change.', accepts: null },
  { id: 'discount', name: 'Discount Calculator', icon: FiTag, tag: 'Final price', text: 'See the final price and how much you save.', accepts: null },
  { id: 'units', name: 'Unit Converter', icon: FiRefreshCw, tag: '6 unit types', text: 'Length, weight, area, volume, data and temperature.', accepts: null },
  { id: 'bmi', name: 'BMI Calculator', icon: FiActivity, tag: 'Weight check', text: 'See your body mass index and a healthy weight range.', accepts: null },
  { id: 'idealweight', name: 'Ideal Weight', icon: FiTarget, tag: 'For your height', text: 'A healthy weight range for your height.', accepts: null },
  { id: 'bodyfat', name: 'Body Fat Calculator', icon: FiBarChart2, tag: 'Tape method', text: 'Estimate body fat from a few tape measurements.', accepts: null },
  { id: 'waist', name: 'Waist to Height', icon: FiMaximize2, tag: 'Belly fat check', text: 'A quick check of fat around the waist.', accepts: null },
  { id: 'bmr', name: 'BMR Calculator', icon: FiZap, tag: 'Energy at rest', text: 'Calories your body uses while resting.', accepts: null },
  { id: 'calories', name: 'Daily Calorie Calculator', icon: FiCoffee, tag: 'Lose, keep or gain', text: 'Calories per day for your activity and goal.', accepts: null },
  { id: 'macros', name: 'Macro Calculator', icon: FiPieChart, tag: 'Protein, carbs, fat', text: 'Split your daily calories into grams.', accepts: null },
  { id: 'water', name: 'Water Intake', icon: FiDroplet, tag: 'Litres per day', text: 'A rough guide to how much water to drink.', accepts: null },
  { id: 'burned', name: 'Calories Burned', icon: FiWind, tag: '17 activities', text: 'Energy used in walking, running, yoga and more.', accepts: null },
  { id: 'heartrate', name: 'Target Heart Rate', icon: FiHeart, tag: 'Training zones', text: 'Heart rate ranges for your workout.', accepts: null },
  { id: 'onerm', name: 'One Rep Max', icon: FiAward, tag: 'Gym strength', text: 'Estimate the heaviest weight you could lift once.', accepts: null },
  { id: 'pace', name: 'Running Pace', icon: FiWatch, tag: 'Pace and speed', text: 'Pace, speed and likely race times.', accepts: null },
]

// The menu, home page and tool tabs are all built from these groups.
const GROUPS = [
  ['image', 'Image', ['compress', 'convert', 'edit', 'bgremove']],
  ['documents', 'PDF & Documents', ['pdf', 'excel', 'invitation', 'biodata', 'passport', 'idcard']],
  ['video', 'Video', ['video']],
  ['business', 'Business', ['invoice', 'certificate', 'qr']],
  ['calculators', 'Calculators', ['gst', 'emi', 'sip', 'age', 'percentage', 'discount', 'units']],
  ['fitness', 'Fitness', ['bmi', 'idealweight', 'bodyfat', 'waist', 'bmr', 'calories', 'macros', 'water', 'burned', 'heartrate', 'onerm', 'pace']],
]

export const CATEGORIES = GROUPS.map(([id, name, ids]) => ({ id, name, tools: ids.map((toolId) => TOOLS.find((t) => t.id === toolId)) }))

// Calculators and fitness have their own menus, apart from the file and business tools.
export const CALCULATORS = CATEGORIES.find((c) => c.id === 'calculators')
export const FITNESS = CATEGORIES.find((c) => c.id === 'fitness')
export const TOOL_CATEGORIES = CATEGORIES.filter((c) => c !== CALCULATORS && c !== FITNESS)

export const categoryOf = (toolId) => CATEGORIES.find((c) => c.tools.some((t) => t.id === toolId))

export function kindOf(file) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf'
  if (file.type.startsWith('video/') || /\.(mp4|mov|mkv|webm|avi)$/i.test(file.name)) return 'video'
  if (file.type.startsWith('image/')) return 'image'
  if (/\.xlsx?$/i.test(file.name)) return 'excel'
  return null
}
