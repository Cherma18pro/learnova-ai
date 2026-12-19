import React from 'react'

export default function GlassCard({ children, className = '', ...props }) {
  return (
    <div className={`glass-card p-5 ${className}`} {...props}>
      {children}
    </div>
  )
}
