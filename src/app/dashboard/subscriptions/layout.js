import SubscriptionSubNav from '@/components/subscriptions/SubscriptionSubNav'

export default function SubscriptionsLayout({ children }) {
  return (
    <div className="space-y-6">
      <SubscriptionSubNav />
      {children}
    </div>
  )
}
