import { LabProvider } from '@/lib/state'
import Shell from '@/components/Shell'
export default async function Page({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params
  return (
    <LabProvider initial={path?.join('/') ?? ''}>
      <Shell />
    </LabProvider>
  )
}
