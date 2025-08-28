import {
  Box,
  Button,
  Flex,
  Text,
  VStack,
  Input,
} from "@chakra-ui/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useCallback, useState, useRef } from "react"
import { FiCamera, FiTrash2, FiUpload } from "react-icons/fi"

import { type ApiError, UsersService } from "@/client"
import useAuth from "@/hooks/useAuth"
import useCustomToast from "@/hooks/useCustomToast"
import { handleError } from "@/utils"
import UserAvatar from "../Common/UserAvatar"

const AvatarUpload = () => {
  const queryClient = useQueryClient()
  const { showSuccessToast } = useCustomToast()
  const { user: currentUser } = useAuth()
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      return UsersService.uploadAvatar({ 
        formData: { avatar: file }
      })
    },
    onSuccess: () => {
      showSuccessToast("Avatar uploaded successfully!")
      queryClient.invalidateQueries({ queryKey: ["currentUser"] })
      setUploadProgress(0)
    },
    onError: (err: ApiError) => {
      handleError(err)
      setUploadProgress(0)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => UsersService.deleteAvatar(),
    onSuccess: () => {
      showSuccessToast("Avatar deleted successfully!")
      queryClient.invalidateQueries({ queryKey: ["currentUser"] })
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
  })

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!file.type.startsWith("image/")) {
      return "Please select an image file"
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"]
    if (!validTypes.includes(file.type)) {
      return "Please select a JPEG, PNG, or WebP image"
    }

    // Check file size (5MB limit)
    const maxSize = 5 * 1024 * 1024 // 5MB in bytes
    if (file.size > maxSize) {
      return "Image must be smaller than 5MB"
    }

    return null
  }

  const handleFileUpload = (file: File) => {
    const error = validateFile(file)
    if (error) {
      handleError({ detail: error } as ApiError)
      return
    }

    // Simulate upload progress
    setUploadProgress(10)
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 100)

    uploadMutation.mutate(file, {
      onSettled: () => {
        clearInterval(progressInterval)
        setUploadProgress(100)
        setTimeout(() => setUploadProgress(0), 500)
      },
    })
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
    // Clear the input to allow re-uploading the same file
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileUpload(files[0])
    }
  }, [])

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  const handleDeleteAvatar = () => {
    deleteMutation.mutate()
  }

  const isUploading = uploadMutation.isPending || uploadProgress > 0

  if (!currentUser) return null

  return (
    <VStack gap={4} align="stretch">
      <Text fontSize="lg" fontWeight="medium">
        Profile Picture
      </Text>

      <Flex align="center" gap={6}>
        <Box position="relative">
          <UserAvatar
            userId={currentUser.id}
            size={80}
            name={currentUser.full_name}
            clickable
            onClick={triggerFileInput}
          />
          <Box
            position="absolute"
            bottom={0}
            right={0}
            bg="blue.500"
            color="white"
            borderRadius="full"
            width="24px"
            height="24px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            cursor="pointer"
            onClick={triggerFileInput}
            _hover={{ bg: "blue.600" }}
          >
            <FiCamera size="12px" />
          </Box>
        </Box>

        <VStack align="start" gap={2} flex={1}>
          {/* Upload Progress */}
          {uploadProgress > 0 && (
            <Box width="full">
              <Text fontSize="sm" color="gray.600" mb={1}>
                Uploading... {uploadProgress}%
              </Text>
              <Box
                width="full"
                height="4px"
                bg="gray.200"
                borderRadius="full"
                overflow="hidden"
              >
                <Box
                  height="full"
                  bg="blue.500"
                  width={`${uploadProgress}%`}
                  transition="width 0.3s ease"
                />
              </Box>
            </Box>
          )}

          {/* Drag and Drop Area */}
          <Box
            border="2px dashed"
            borderColor={isDragOver ? "blue.400" : "gray.300"}
            borderRadius="lg"
            p={4}
            width="full"
            textAlign="center"
            cursor="pointer"
            bg={isDragOver ? "blue.50" : "gray.50"}
            _hover={{ bg: "gray.100", borderColor: "gray.400" }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileInput}
          >
            <VStack gap={2}>
              <FiUpload size="24px" color="var(--chakra-colors-gray-500)" />
              <Text fontSize="sm" color="gray.600">
                Drop an image here or click to browse
              </Text>
              <Text fontSize="xs" color="gray.500">
                JPEG, PNG, or WebP • Max 5MB
              </Text>
            </VStack>
          </Box>

          {/* Action Buttons */}
          <Flex gap={2}>
            <Button
              size="sm"
              variant="solid"
              leftIcon={<FiUpload />}
              onClick={triggerFileInput}
              loading={isUploading}
              disabled={isUploading}
            >
              Upload New
            </Button>
            <Button
              size="sm"
              variant="outline"
              colorPalette="red"
              leftIcon={<FiTrash2 />}
              onClick={handleDeleteAvatar}
              loading={deleteMutation.isPending}
              disabled={deleteMutation.isPending || isUploading}
            >
              Remove
            </Button>
          </Flex>
        </VStack>
      </Flex>

      {/* Hidden file input */}
      <Input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        display="none"
      />
    </VStack>
  )
}

export default AvatarUpload