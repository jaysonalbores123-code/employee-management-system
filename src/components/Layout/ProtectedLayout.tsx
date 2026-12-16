import { Box, Flex } from '@chakra-ui/react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Header from '@/components/Layout/Header'
import { useAuth } from '@/context/AuthContext'

export default function ProtectedLayout() {
  const { session } = useAuth()
  const location = useLocation()

  if (!session) return <Navigate to='/login' replace state={{ from: location.pathname }} />

  return (
    <Flex direction='column' minH='100vh' w='100%'>
      <Header />
      <Box as='main' flex='1' w='100%' p={{ base: 4, md: 6 }}>
        <Outlet />
      </Box>
    </Flex>
  )
}
