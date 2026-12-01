import './style.css'

interface BingResponse {
  images?: { urlbase?: string }[]
}

const wallpaperImage = document.createElement('img')
wallpaperImage.alt = 'Bing 今日壁纸'
wallpaperImage.hidden = true

const errorMessage = document.createElement('p')
errorMessage.setAttribute('role', 'alert')
errorMessage.textContent = '暂时无法加载 Bing 今日壁纸'
errorMessage.hidden = true

document.body.append(wallpaperImage, errorMessage)

function showError() {
  wallpaperImage.hidden = true
  errorMessage.hidden = false
}

async function loadWallpaper() {
  try {
    // 微软官方应用 API 支持跨域请求, 返回 Bing 美区当天的壁纸
    const response = await fetch('https://bingwallpaper.microsoft.com/api/BWC/getHPImages', {
      cache: 'no-store',
      credentials: 'omit',
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) {
      throw new Error('Bing API 请求失败')
    }

    const data: BingResponse = await response.json()
    const urlBase = data.images?.[0]?.urlbase
    if (typeof urlBase !== 'string') {
      throw new Error('Bing 图片 URL 无效')
    }

    const imageUrl = new URL(urlBase)
    const imageId = imageUrl.searchParams.get('id')
    if (
      imageUrl.origin !== 'https://www.bing.com' ||
      imageUrl.pathname !== '/th' ||
      !imageId ||
      !/^OHR\.[\w-]+_UHD\.jpg$/.test(imageId)
    ) {
      throw new Error('Bing 图片 URL 无效')
    }

    // 仅保留原图 ID, 移除 API 附带的裁剪和缩放参数
    imageUrl.search = new URLSearchParams({ id: imageId }).toString()
    wallpaperImage.src = imageUrl.href
  } catch (cause) {
    console.error('加载 Bing 今日壁纸失败', cause)
    showError()
  }
}

wallpaperImage.addEventListener('load', () => {
  wallpaperImage.hidden = false
})
wallpaperImage.addEventListener('error', showError)

void loadWallpaper()
