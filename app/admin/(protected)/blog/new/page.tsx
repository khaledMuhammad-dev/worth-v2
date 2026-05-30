'use client'
// New blog post — renders the editor with slug param = "new"
import dynamic from 'next/dynamic'

// Reuse the same slug-based editor
export { default } from '../[slug]/page'
