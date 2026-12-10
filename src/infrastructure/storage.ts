/** 失敗しても止まらない localStorage の読み書き (プライベートモードや容量超過で投げることがある)。 */
export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // 保存できなくても画面は動かす
  }
}
