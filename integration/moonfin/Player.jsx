// MPL-2.0. Mounted by the Solid TV route, only for the lifetime of a video or player settings.
import { onMount, onCleanup } from 'solid-js'
import { getApiKey, getServerUrl, getServerType, getUserId, getDeviceId } from '../services/jellyfinApi.js'
import { getAllServersArray } from '../services/multiServerManager.js'
import { router } from '../app/router.js'
import { browseRefresh } from '../state/browseCache.js'
import { getStore, toast } from '../state/store.js'
import { holdScreensaver, wake } from '../state/shell/idle.js'
import { stop as stopAudio } from '../state/audioPlayer.js'
import { currentLocale } from '../services/i18n.js'
import { playbackRequest, sessionFor } from './request.mjs'

export default function LitefinView(props) {
  let frame
  let timer
  let closed = false
  let ready = false
  const settings = props.tab != null
  const finish = (error) => {
    if (closed) return
    closed = true
    if (!router.back()) router.to('/home', {}, { replace: true })
    if (!settings) browseRefresh()
    if (error) toast(currentLocale().startsWith('es') ? 'No se pudo abrir Litefin. Comprueba la sesión de Jellyfin.' : 'Could not open Litefin. Check the Jellyfin session.')
  }
  onMount(async () => {
    try {
      const current = {
        serverType: getServerType(), url: getServerUrl(), userId: getUserId(),
        accessToken: getApiKey(), username: getStore().user?.Name
      }
      const request = settings ? { path: '/settings', tab: props.tab } : playbackRequest(props)
      const tags = props.server
      const sessions = tags ? await getAllServersArray() : []
      if (closed) return
      if (current.accessToken !== getApiKey()) return finish(true)
      const overlay = sessionFor(current, tags, sessions)
      overlay.app_language = currentLocale().toLowerCase()
      if (getDeviceId()) overlay['litefin:deviceId'] = getDeviceId()
      if (request.transcode) {
        overlay['player:forceTranscode'] = 'true'
        overlay['player:forceDirectPlay'] = 'off'
        if (request.bitrate) {
          overlay['player:maxBitrateInternet'] = String(request.bitrate)
          overlay['player:maxBitrateInNetwork'] = String(request.bitrate)
        }
      }
      stopAudio()
      holdScreensaver('mixfin', true)
      frame = document.createElement('iframe')
      frame.title = settings ? 'Litefin settings' : 'Litefin'
      frame.id = 'mixfin-litefin'
      frame.allow = 'autoplay; fullscreen'
      frame.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;border:0;background:#000;z-index:2147483647'
      // The build supplies a static document with a base pointing at the Litefin assets.
      // No messages, query-string credentials or second persistent login.
      frame.mixfinStart = () => {
        delete frame.mixfinStart
        return { overlay, request, finish, ready: () => { ready = true; clearTimeout(timer) } }
      }
      timer = setTimeout(() => { if (!ready) finish(true) }, 30000)
      frame.srcdoc = window.mixfinPlayerDocument
      document.body.appendChild(frame)
      frame.focus()
    } catch {
      finish(true)
    }
  })
  onCleanup(() => {
    closed = true
    clearTimeout(timer)
    if (frame) {
      frame.remove()
      holdScreensaver('mixfin', false)
      wake()
      window.focus()
    }
  })
  return <view width={1920} height={1080} color="#000000ff" />
}
