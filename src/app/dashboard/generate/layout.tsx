import React from 'react'

type Props = {
    children: React.ReactNode
}

const GeneratePlanLayout = ({children}: Props) => {
  return (
    <>{children}</>
  )
}

export default GeneratePlanLayout