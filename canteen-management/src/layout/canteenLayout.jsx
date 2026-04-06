import React from 'react'
import { Outlet } from "react-router-dom"
import CanteenSidbar from "../canteen/component/CanteenSidbar"

function CanteenLayout(){
  return(
    <div className="flex">

      <CanteenSidbar/>

      <div className="flex-1 p-6 bg-gray-100 min-h-screen">
              <div className="ml-56 min-h-screen bg-gray-100">
          <Outlet  />
      </div>
      </div>

    </div>
  )
}

export default CanteenLayout