"use client";

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAthletesByUserId } from '@/services/athlete/api';
import FullscreenLoader from '@/components/fullscreenLoader';


function page() {
    const {
		data: athletes,
		isLoading,
		error,
	} = useQuery({
		queryKey: ["athletes"],
		queryFn: getAthletesByUserId,
	});

  if (isLoading) return <FullscreenLoader/>
  if(error) return <div> Error Al obtener los usuarios</div>
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-semibold text-gray-900 mb-8 text-center">
          Lista de Atletas
        </h1>
        
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <ul className="divide-y divide-gray-100">
            {athletes?.map((athlete) => (
              <li key={athlete.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-150">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-600 font-medium">
                        {athlete.first_name[0]}{athlete.last_name?.[0] || ''}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-medium text-gray-900">
                        {athlete.first_name} {athlete.last_name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {athlete.license_number || 'Sin número de licencia'}
                      </p>
                    </div>
                  </div>
                  <div className="text-gray-400">
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          
          {athletes?.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-gray-500">No hay atletas registrados</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default page