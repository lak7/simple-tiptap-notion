import { useEffect, useMemo, useRef, useState } from "react"
import type { EmojiItem } from "@tiptap/extension-emoji"
import { cn } from "@/lib/tiptap-utils"

// --- Hooks ---
import { useMenuNavigation } from "@/hooks/use-menu-navigation"

// --- Lib ---
import { getElementOverflowPosition } from "@/lib/tiptap-collab-utils"

// --- UI Primitives ---
import { Button, ButtonGroup } from "@/components/tiptap-ui-primitive/button"
import { Input } from "@/components/tiptap-ui-primitive/input"
import { Card, CardBody, CardHeader } from "@/components/tiptap-ui-primitive/card"

import { getFilteredEmojis } from "@/components/tiptap-ui/emoji-menu/emoji-menu-utils"


export interface EmojiMenuItemProps<T extends EmojiItem> {
  emoji: T
  index: number
  isSelected: boolean
  onSelect: (emoji: T) => void
  selector: string
}

export const EmojiMenuItem = <T extends EmojiItem>(
  props: EmojiMenuItemProps<T>
) => {
  const { emoji, isSelected, onSelect, selector } = props
  const itemRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const menuElement = document.querySelector(selector) as HTMLElement
    if (!itemRef.current || !isSelected || !menuElement) return

    const overflow = getElementOverflowPosition(itemRef.current, menuElement)
    if (overflow === "top") {
      itemRef.current.scrollIntoView(true)
    } else if (overflow === "bottom") {
      itemRef.current.scrollIntoView(false)
    }
  }, [isSelected, selector])

  if (!emoji) return null

  return (
    <Button
      ref={itemRef}
      variant="ghost"
      className={cn(
        "w-full justify-start text-left",
        isSelected && "bg-gray-100 dark:bg-gray-800"
      )}
      onClick={() => onSelect(emoji)}
    >
      {emoji.fallbackImage ? (
        <img
          className="h-4 w-4 mr-2"
          src={emoji.fallbackImage}
          alt={emoji.name}
        />
      ) : (
        <span className="h-4 w-4 mr-2 flex items-center justify-center text-sm">{emoji.emoji}</span>
      )}
      <span className="flex-1 truncate text-sm">:{emoji.name}:</span>
    </Button>
  )
}

export interface EmojiMenuProps<T extends EmojiItem> {
  emojis: T[]
  onSelect: (emoji: T) => void
  onClose?: () => void
  showSearch?: boolean
  selector?: string
}

export const EmojiMenu = <T extends EmojiItem>(props: EmojiMenuProps<T>) => {
  const {
    emojis,
    onSelect,
    onClose,
    showSearch = false,
    selector = ".emoji-menu-list",
  } = props

  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const [searchQuery, setSearchQuery] = useState<string>("")

  const filteredEmojis = useMemo(() => {
    const filtered = getFilteredEmojis({ query: searchQuery, emojis })
    return filtered
  }, [emojis, searchQuery])

  const { selectedIndex } = useMenuNavigation({
    containerRef,
    query: searchQuery,
    items: filteredEmojis,
    onSelect,
    onClose,
  })

  const renderedItems = useMemo(() => {
    return filteredEmojis.map((emoji, index) => (
      <EmojiMenuItem
        key={emoji.name}
        emoji={emoji}
        index={index}
        isSelected={index === selectedIndex}
        onSelect={() => onSelect(emoji)}
        selector={selector}
      />
    ))
  }, [filteredEmojis, selectedIndex, onSelect, selector])

  return (
    <Card ref={containerRef} className="overflow-hidden">
      {showSearch && (
        <CardHeader className="p-2 pb-0">
          <Input
            ref={searchRef}
            type="text"
            placeholder="Add a emoji reaction..."
            value={searchQuery}
            autoFocus
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </CardHeader>
      )}

      {renderedItems.length ? (
        <CardBody className="emoji-menu-list max-h-[14rem] overflow-y-auto overscroll-contain w-full p-1">
          <ButtonGroup className="flex flex-col gap-0.5">{renderedItems}</ButtonGroup>
        </CardBody>
      ) : null}
    </Card>
  )
}
