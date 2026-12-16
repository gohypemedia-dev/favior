import type { Metadata } from "next"
import { Suspense } from "react"
import AdminSkeleton from "@/components/admin/AdminSkeleton"

import { CreateOrderClient } from "./create-order-client"

export const metadata: Metadata = {
  title: "Create order | Favior Admin",
  description: "Create draft orders, add products, and configure payment details.",
}

export default function CreateOrderPage() {
  return (
    <Suspense fallback={<AdminSkeleton layout="editor" />}>
      <CreateOrderClient />
    </Suspense>
  )
}
