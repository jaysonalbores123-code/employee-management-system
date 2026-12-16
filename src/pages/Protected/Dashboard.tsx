import { Box, Code, Flex, Heading, Stack, Text } from '@chakra-ui/react'
import { useAuth } from '@/context/AuthContext'

export default function Dashboard() {
  const { session } = useAuth()
  return (
    <Stack w='100%' h='100%' gap='1.25rem'>
      <Heading fontSize={{ base: '1.25rem', md: '1.5rem' }} fontWeight='600'>Dashboard</Heading>
      <Flex w='100%' minH={{ base: '16rem', md: '24rem' }} align='center' justify='center' bg='bg.subtle' borderWidth='1px' borderStyle='dashed' borderRadius='sm' p={{ base: '1.25rem', md: '2rem' }} textAlign='center'>
        <Box>
          <Text fontSize={{ base: '0.875rem', md: '1rem' }} color='fg.muted'>
            Welcome{session ? `, ${session.full_name}` : ''}. Signed in as <Code fontSize='0.875rem'>{session?.is_admin ? 'admin' : 'non-admin'}</Code>.
          </Text>
        </Box>
      </Flex>
    </Stack>
  )
}
