// Tool search, favourites and recently used. Plain functions, no browser needed
// except for load/save.

// Extra words people type, including Hindi words in English letters.
export const KEYWORDS = {
  compress: 'reduce size kb mb shrink chota photo jpg',
  convert: 'format jpg jpeg png webp change badlo',
  edit: 'crop resize rotate flip filter text brightness',
  bgremove: 'background remove transparent cutout hatao',
  pdf: 'merge split join extract images to pdf jodo',
  passport: 'photo signature sign form exam visa kb size',
  idcard: 'aadhaar pan card print a4 front back identity',
  video: 'mp4 reduce size shrink chota',
  invoice: 'bill billing gst tax receipt business',
  biodata: 'marriage biodata shaadi shadi vivah rishta parichay patra wedding resume',
  invitation: 'invite card nimantran patrika shaadi shadi wedding engagement sagai haldi mehendi sangeet birthday griha pravesh anniversary namkaran party',
  certificate: 'certificate pramaan patra award appreciation internship bulk signature template employee of the quarter month star performer',
  qr: 'qrcode upi wifi whatsapp link scan payment',
  gst: 'tax cgst sgst igst calculator hisab',
  emi: 'loan interest bank kist calculator home car',
  sip: 'mutual fund investment return calculator',
  age: 'birthday date of birth umar calculator',
  percentage: 'percent marks calculator pratishat',
  discount: 'sale offer price off calculator chhoot',
  units: 'convert length weight area gaj tola temperature kg feet',
  bmi: 'body mass index weight motapa vajan fitness health calculator',
  idealweight: 'ideal weight height vajan fitness calculator',
  bodyfat: 'body fat percentage charbi fitness calculator',
  waist: 'waist height ratio belly pet kamar fitness',
  bmr: 'basal metabolic rate calorie fitness',
  calories: 'tdee daily calorie diet weight loss gain vajan fitness',
  macros: 'protein carbs fat diet gym fitness',
  water: 'paani pani drink hydration fitness',
  burned: 'calories burn walking running yoga exercise fitness',
  heartrate: 'heart rate pulse dhadkan cardio zone fitness',
  onerm: 'one rep max 1rm bench squat deadlift gym fitness',
  pace: 'running pace speed marathon 5k race fitness',
}

// Every typed word must appear somewhere. Matches in the name rank first.
export function searchTools(tools, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return tools
  return tools
    .map((tool) => {
      const name = tool.name.toLowerCase()
      const all = `${name} ${tool.text} ${tool.tag} ${KEYWORDS[tool.id] ?? ''}`.toLowerCase()
      if (!words.every((word) => all.includes(word))) return null
      return { tool, score: words.filter((word) => name.includes(word)).length }
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((match) => match.tool)
}

export const toggleFavourite = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

export const addRecent = (list, id, limit = 6) => [id, ...list.filter((x) => x !== id)].slice(0, limit)

export function loadList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return Array.isArray(value) ? value.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    // Storage can be blocked. The list still works for this visit.
  }
}
