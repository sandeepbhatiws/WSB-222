"use client"
import { useParams } from 'next/navigation'
import React from 'react'

export default function page() {

    const params = useParams();

    // console.log(params.slug)

    console.log(params)

  return (
    <div>
        Blog Listings
    </div>
  )
}
