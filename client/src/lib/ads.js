// Ad places on the site. To show an ad, put its picture in client/public/ads/
// and fill in `image` (and `mobileImage` for banners) and `link`.
// An empty place shows a sample box while you work on the site, and nothing on
// the live site.
export const ADS = {
  // A dummy ad for BelievInTech until a real one is sold.
  billboard: { shape: 'billboard', image: '/ads/believintech-big.svg', mobileImage: '/ads/believintech-big-mobile.svg', link: 'https://believintech.com/' },
  // In the middle of the home page.
  middle: { shape: 'strip', image: '/ads/cde-wide.svg', mobileImage: '/ads/cde-mobile.svg', link: 'https://coredigitalexpansion.com/' },
  // The slimmer banner on tool pages, so the tool stays near the top.
  header: { shape: 'banner', image: '/ads/believintech-wide.svg', mobileImage: '/ads/believintech-mobile.svg', link: 'https://believintech.com/' },
  footer: { shape: 'banner', image: '/ads/boxrox-wide.svg', mobileImage: '/ads/boxrox-mobile.svg', link: 'https://www.boxrox.com/' },
  // Square ads for the scroll popup, which then stays small at the bottom left.
  squareOne: { shape: 'square', image: '/ads/bulwark.svg', link: 'https://bulwarkcapital.in/' },
  squareTwo: { shape: 'square', image: '/ads/vrexpert.svg', link: 'https://vr-expert.com/' },
}

// The sizes to design each picture in, as width x height in pixels.
export const SIZES = { banner: { desktop: [970, 90], mobile: [320, 100] }, square: { desktop: [320, 320] }, billboard: { desktop: [970, 250], mobile: [300, 250] }, strip: { desktop: [970, 120], mobile: [300, 160] } }
