import React from 'react'
import { useContext } from 'react'
import UserContext from '../context/userContext'
import { Navigate, useNavigate } from 'react-router-dom'


function ProtectedRoute({children, role}){

        const user = useContext(UserContext)
        const token = localStorage.getItem("token")
        const navigate = useNavigate()
        if(!user || !token){
                     return <Navigate to="/login" replace />;
        }

        if(!role && user.role!== role){
             return <Navigate to="/login" replace />;
        }
        return children

    return(
        <>

        </>
    )
}

export {ProtectedRoute}