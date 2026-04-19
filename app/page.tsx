import dynamic from 'next/dynamic'
const RevenueApp = dynamic(() => import('@/components/RevenueApp'), { ssr: false })
export default function Page() { return <RevenueApp /> }
