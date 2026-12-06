/* 人物立绘（来自 D:\腾讯光子项目\人物配图，等比压缩至 420×560） */
import player from './art/portrait-player.jpg'
import mikhail from './art/portrait-mikhail.jpg'
import claire from './art/portrait-claire.jpg'
import jack from './art/portrait-jack.jpg'
import oliver from './art/portrait-oliver.jpg'
import julian from './art/portrait-julian.jpg'
import mara from './art/portrait-mara.jpg'
import frank from './art/portrait-frank.jpg'
import rosa from './art/portrait-rosa.jpg'
import anna from './art/portrait-anna.jpg'
import amy from './art/portrait-amy.jpg'
import simon from './art/portrait-simon.jpg'
import gordon from './art/portrait-gordon.jpg'

/** portrait 标识 → 立绘 URL（characters.ts 的 portrait 字段） */
export const PORTRAITS: Record<string, string> = {
  player,
  mikhail,
  claire,
  jack,
  oliver,
  julian,
  mara,
  frank,
  rosa,
  anna,
  amy,
  simon,
  gordon,
}
