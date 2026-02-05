"use client"

import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react"
import { cn } from "@/lib/tiptap-utils"

type ImageLoadingStatus = "idle" | "loading" | "loaded" | "error"
type Size = "default" | "sm" | "lg" | "xl"

interface AvatarContextValue {
  imageLoadingStatus: ImageLoadingStatus
  onImageLoadingStatusChange: (status: ImageLoadingStatus) => void
  size: Size
}

interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: Size
  userColor?: string
}

interface AvatarImageProps
  extends Omit<
    React.ImgHTMLAttributes<HTMLImageElement>,
    "onLoadingStatusChange" | "src"
  > {
  src?: string
  onLoadingStatusChange?: (status: ImageLoadingStatus) => void
}

interface AvatarFallbackProps extends React.HTMLAttributes<HTMLSpanElement> {
  delayMs?: number
}

interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  maxVisible?: number
  children: React.ReactNode
}

const AvatarContext = createContext<AvatarContextValue | undefined>(undefined)

const useAvatarContext = () => {
  const context = useContext(AvatarContext)
  if (!context) {
    throw new Error("Avatar components must be used within an Avatar.Root")
  }
  return context
}

const useImageLoadingStatus = (
  src?: string,
  referrerPolicy?: React.HTMLAttributeReferrerPolicy
): ImageLoadingStatus => {
  const initialStatus = !src ? "error" : "loading"
  const [loadingStatus, setLoadingStatus] =
    useState<ImageLoadingStatus>(initialStatus)

  useLayoutEffect(() => {
    if (!src) {
      return
    }

    let isMounted = true
    const image = new window.Image()

    const updateStatus = (status: ImageLoadingStatus) => () => {
      if (!isMounted) return
      setLoadingStatus(status)
    }

    image.onload = updateStatus("loaded")
    image.onerror = updateStatus("error")
    image.src = src
    if (referrerPolicy) image.referrerPolicy = referrerPolicy

    return () => {
      isMounted = false
    }
  }, [src, referrerPolicy])

  return loadingStatus
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  (
    { children, className = "", size = "default", userColor, ...props },
    ref
  ) => {
    const [imageLoadingStatus, setImageLoadingStatus] =
      useState<ImageLoadingStatus>("idle")

    const onImageLoadingStatusChange = useCallback(
      (status: ImageLoadingStatus) => {
        setImageLoadingStatus(status)
      },
      []
    )

    const contextValue = useMemo(
      () => ({
        imageLoadingStatus,
        onImageLoadingStatusChange,
        size,
      }),
      [imageLoadingStatus, onImageLoadingStatusChange, size]
    )

    const style = userColor
      ? ({ backgroundColor: userColor } as React.CSSProperties)
      : undefined

    const sizeClasses = {
      default: "h-6 w-6 text-[0.5rem]",
      sm: "h-5 w-5 text-[0.4375rem]",
      lg: "h-7 w-7 text-[0.625rem]",
      xl: "h-9 w-9 text-[0.75rem]",
    }

    return (
      <AvatarContext.Provider value={contextValue}>
        <span
          {...props}
          ref={ref}
          className={cn(
            "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full align-middle",
            sizeClasses[size],
            className
          )}
          style={style}
          data-size={size}
        >
          <span className="flex h-full w-full items-center justify-center rounded-full bg-gray-200 dark:bg-gray-800">
            {children}
          </span>
        </span>
      </AvatarContext.Provider>
    )
  }
)

Avatar.displayName = "Avatar"

export const AvatarImage = forwardRef<HTMLImageElement, AvatarImageProps>(
  ({ onLoadingStatusChange, src, className = "", ...props }, ref) => {
    const { onImageLoadingStatusChange } = useAvatarContext()
    const imageLoadingStatus = useImageLoadingStatus(src, props.referrerPolicy)

    useLayoutEffect(() => {
      if (imageLoadingStatus !== "idle") {
        onLoadingStatusChange?.(imageLoadingStatus)
        onImageLoadingStatusChange(imageLoadingStatus)
      }
    }, [imageLoadingStatus, onLoadingStatusChange, onImageLoadingStatusChange])

    if (imageLoadingStatus !== "loaded") return null

    return (
      <img
        {...props}
        ref={ref}
        src={src}
        className={cn("h-full w-full rounded-full object-cover", className)}
      />
    )
  }
)

AvatarImage.displayName = "AvatarImage"

export const AvatarFallback = forwardRef<HTMLSpanElement, AvatarFallbackProps>(
  ({ delayMs, className = "", children, ...props }, ref) => {
    const context = useAvatarContext()
    const [canRender, setCanRender] = useState(delayMs === undefined)

    useEffect(() => {
      if (delayMs !== undefined) {
        const timerId = window.setTimeout(() => setCanRender(true), delayMs)
        return () => window.clearTimeout(timerId)
      }
    }, [delayMs])

    if (!canRender || context.imageLoadingStatus === "loaded") return null

    return (
      <>
        <span className={cn("absolute inset-0 rounded-full", className)} style={{ backgroundColor: "inherit" }} />
        <span
          {...props}
          ref={ref}
          className={cn(
            "relative flex h-full w-full items-center justify-center rounded-full font-semibold text-gray-600 dark:text-gray-400",
            className
          )}
        >
          {children}
        </span>
      </>
    )
  }
)

AvatarFallback.displayName = "AvatarFallback"

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  maxVisible,
  children,
  className = "",
  ...props
}) => {
  const childrenArray = Children.toArray(children)
  const visibleAvatars = maxVisible
    ? childrenArray.slice(0, maxVisible)
    : childrenArray
  const remainingCount = childrenArray.length - visibleAvatars.length

  let avatarProps: AvatarProps = {}

  Children.forEach(children, (child) => {
    if (
      isValidElement(child) &&
      child.type &&
      typeof child.type !== "string" &&
      (child.type as { displayName?: string }).displayName === "Avatar"
    ) {
      avatarProps = { ...avatarProps, ...(child.props as AvatarProps) }
      return
    }
  })

  // Clone children to add margin and border classes for group
  const groupedChildren = visibleAvatars.map((child, index) => {
    if (isValidElement(child)) {
      return cloneElement(child as React.ReactElement<{ className?: string }>, {
        className: cn(
          (child.props as { className?: string }).className,
          index > 0 && "-ml-2",
          "ring-2 ring-white dark:ring-gray-900"
        )
      })
    }
    return child
  })

  return (
    <div
      {...props}
      className={cn("inline-flex items-center", className)}
      data-max-user-visible={maxVisible}
    >
      {groupedChildren}
      {remainingCount > 0 && (
        <Avatar {...avatarProps} className="ring-2 ring-white dark:ring-gray-900 -ml-2">
          <AvatarFallback>+{remainingCount}</AvatarFallback>
        </Avatar>
      )}
    </div>
  )
}

AvatarGroup.displayName = "AvatarGroup"
