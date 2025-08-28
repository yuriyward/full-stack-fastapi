import { Box, Image } from "@chakra-ui/react"
import { useState } from "react"

import { Skeleton } from "../ui/skeleton"

interface UserAvatarProps {
  userId: string
  size?: number
  name?: string | null
  clickable?: boolean
  onClick?: () => void
}

const UserAvatar = ({ 
  userId, 
  size = 40, 
  name, 
  clickable = false, 
  onClick 
}: UserAvatarProps) => {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  // If no userId, show fallback immediately
  const shouldShowFallback = !userId

  // Generate avatar URL - now public endpoint with cache busting
  const avatarUrl = `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/v1/users/${userId}/avatar?t=${Date.now()}`

  const handleImageLoad = () => {
    setIsLoading(false)
    setHasError(false)
  }

  const handleImageError = () => {
    setIsLoading(false)
    setHasError(true)
  }

  const handleClick = () => {
    if (clickable && onClick) {
      onClick()
    }
  }

  // Generate initials fallback
  const getInitials = (fullName: string | null | undefined) => {
    if (!fullName) return "?"
    const words = fullName.trim().split(" ")
    if (words.length === 1) {
      return words[0][0].toUpperCase()
    }
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
  }

  const initials = getInitials(name)

  return (
    <Box
      position="relative"
      width={`${size}px`}
      height={`${size}px`}
      cursor={clickable ? "pointer" : "default"}
      onClick={handleClick}
    >
      {isLoading && !shouldShowFallback && (
        <Skeleton
          width={`${size}px`}
          height={`${size}px`}
          borderRadius="full"
          position="absolute"
          top={0}
          left={0}
        />
      )}
      
      {!hasError && !shouldShowFallback ? (
        <Image
          src={avatarUrl}
          alt={`${name || "User"} avatar`}
          width={`${size}px`}
          height={`${size}px`}
          borderRadius="full"
          objectFit="cover"
          onLoad={handleImageLoad}
          onError={handleImageError}
          style={{ display: isLoading ? "none" : "block" }}
        />
      ) : (
        // Fallback avatar with initials
        <Box
          width={`${size}px`}
          height={`${size}px`}
          borderRadius="full"
          bg="blue.500"
          color="white"
          display="flex"
          alignItems="center"
          justifyContent="center"
          fontSize={`${Math.max(size / 3, 12)}px`}
          fontWeight="bold"
          style={{ display: (isLoading && !shouldShowFallback) ? "none" : "flex" }}
        >
          {initials}
        </Box>
      )}
    </Box>
  )
}

export default UserAvatar