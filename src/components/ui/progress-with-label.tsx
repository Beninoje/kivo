import { Field, FieldLabel } from "@/components/ui/field"
import { Progress } from "@/components/ui/progress"

type Props = {
  progress: number
}

export function ProgressWithLabel({ progress }: Props) {
  return (
    <Field className="w-full">
      <FieldLabel htmlFor="progress-upload" className="flex justify-between">
        <span>Generating your plan...</span>
        <span>{Math.round(progress)}%</span>
      </FieldLabel>
      <Progress value={progress} id="progress-upload" />
    </Field>
  )
}
