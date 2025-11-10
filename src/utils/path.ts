import { base_path } from "."
import { ObjType } from "~/types"

export const standardizePath = (path: string, noRootSlash?: boolean) => {
  if (path.endsWith("/")) {
    path = path.slice(0, -1)
  }
  if (!path.startsWith("/")) {
    path = "/" + path
  }
  if (noRootSlash && path === "/") {
    return ""
  }
  return path
}

export const pathResolve = (...paths: string[]) => {
  return new URL(pathJoin(...paths), location.origin).pathname
}

export const pathJoin = (...paths: string[]) => {
  return paths.join("/").replace(/\/{2,}/g, "/")
}

export const joinBase = (...paths: string[]) => {
  return pathJoin(base_path, ...paths)
}

export const trimBase = (path: string) => {
  const res = path.replace(base_path, "")
  if (res.startsWith("/")) {
    return res
  }
  return "/" + res
}

export const pathBase = (path: string) => {
  return path.split("/").pop()
}

export const pathDir = (path: string) => {
  return path.split("/").slice(0, -1).join("/")
}

export const encodePath = (path: string, all?: boolean) => {
  return path
    .split("/")
    .map((p) =>
      all
        ? encodeURIComponent(p)
        : p
            .replace(/%/g, "%25")
            .replace(/\?/g, "%3F")
            .replace(/#/g, "%23")
            .replace(/ /g, "%20"),
    )
    .join("/")
}

export const ext = (path: string): string => {
  return path.split(".").pop() ?? ""
}

export const baseName = (fullName: string) => {
  return fullName.split(".").slice(0, -1).join(".")
}

/**
 * 查找视频文件的同名图片文件
 * @param videoName 视频文件名
 * @param allObjs 当前目录下的所有文件对象
 * @returns 同名图片的缩略图URL，如果不存在则返回null
 */
export const findThumbnailForVideo = (
  videoName: string,
  allObjs: Array<{ name: string; type: ObjType; thumb: string }>,
): string | null => {
  const videoBaseName = baseName(videoName)
  const imageExtensions = ["jpg", "jpeg", "png", "webp", "gif", "bmp"]
  
  for (const obj of allObjs) {
    // 检查是否是图片文件
    if (obj.type === ObjType.IMAGE) {
      const objBaseName = baseName(obj.name)
      const objExt = ext(obj.name).toLowerCase()
      
      // 检查是否是同名图片
      if (objBaseName === videoBaseName && imageExtensions.includes(objExt)) {
        return obj.thumb
      }
    }
  }
  
  return null
}

export function createMatcher(path: string) {
  const segments = path.split("/").filter(Boolean)
  const len = segments.length

  return (location: string) => {
    const locSegments = location.split("/").filter(Boolean)
    const lenDiff = locSegments.length - len
    if (lenDiff < 0) return null

    let matchPath = len ? "" : "/"

    for (let i = 0; i < len; i++) {
      const segment = segments[i]
      const locSegment = locSegments[i]

      if (
        segment.localeCompare(locSegment, undefined, {
          sensitivity: "base",
        }) !== 0
      ) {
        return null
      }
      matchPath += `/${locSegment}`
    }

    return matchPath
  }
}
