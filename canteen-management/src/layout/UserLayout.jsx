import React from 'react'
import UserSidebar from '../user/component/UserSidebar'
import { Outlet } from 'react-router-dom'

function UserLayout(){
    return(
        <>
           <div className='flex'>
            <UserSidebar />
      <div className="ml-56 min-h-screen bg-gray-100">
          <Outlet  />
      </div>
           </div>
        </>
    )
}

export {UserLayout}