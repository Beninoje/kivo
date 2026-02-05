"use client"

import { useState } from "react"
import type { Plan } from "@/generated/prisma/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { mutate } from "swr"

export function usePlanActions() {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)

  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const router = useRouter();
  /* ---------------- OPENERS ---------------- */

  const openEdit = (plan: Plan) => {
    setSelectedPlan(plan)
    setEditOpen(true)
  }

  const openDelete = (plan: Plan) => {
    setSelectedPlan(plan)
    setDeleteOpen(true)
  }

  /* ---------------- ACTIONS ---------------- */

  const submitEdit = async (updatedName: string) => {
    if (!selectedPlan) return

    try {
      setIsLoading(true)

      // 🔁 replace with tRPC mutation later
      await fetch("/api/plans/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          name: updatedName,
        }),
      })
      mutate("/api/plans/get-all", (oldPlans: any) => {
      return oldPlans.map((p: any) =>
        p.id === selectedPlan.id ? { ...p, name: updatedName } : p
      );
    }, false);
      toast.success("Plan updated successfully")
      router.refresh();
      setEditOpen(false)
    } catch (err) {
      console.error("Failed to update plan", err)
        toast.error("Failed to update plan")
    } finally {
      setIsLoading(false)
    }
  }

  const confirmDelete = async () => {
    if (!selectedPlan) return

    try {
      setIsLoading(true)

      // 🔁 replace with tRPC mutation later
      await fetch("/api/plans/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
        }),
      })

      toast.success("Plan deleted successfully")

        mutate("/api/plans/get-all", (oldPlans: any) =>
        oldPlans.filter((p: any) => p.id !== selectedPlan.id),
        false 
      );

      mutate("/api/plans/get-all");

      router.replace("/dashboard");
      
      setDeleteOpen(false)
    } catch (err) {
      toast.error("Failed to delete plan")
      console.error("Failed to delete plan", err)
    } finally {
      setIsLoading(false)
    }
  }

  return {
    /* state */
    selectedPlan,
    editOpen,
    deleteOpen,
    isLoading,

    /* setters */
    setEditOpen,
    setDeleteOpen,
    setSelectedPlan,

    /* actions */
    openEdit,
    openDelete,
    submitEdit,
    confirmDelete,
  }
}
