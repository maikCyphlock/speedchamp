"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { nanoid } from 'nanoid'
import { addAthlete } from '@/services/athlete/api';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
// Definir el esquema del formulario usando Zod
const athleteSchema = z.object({
    firstName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
    lastName: z.string().min(2, 'El apellido debe tener al menos 2 caracteres'),
    email: z.string().email('Por favor ingrese un correo electrónico válido'),
    phone: z.string().min(10, 'El número de teléfono debe tener al menos 10 dígitos'),
    dateOfBirth: z.string().refine((val) => !isNaN(Date.parse(val)), {
        message: 'Por favor ingrese una fecha válida',
    }),
    gender: z.enum(['male', 'female', 'other']),
    clubId: z.string().min(1, 'Por favor seleccione un club'),
    licenseNumber: z.string().optional(),
    emergencyContact: z.object({
        name: z.string().min(2, 'Se requiere el nombre del contacto de emergencia'),
        phone: z.string().min(10, 'Se requiere el teléfono del contacto de emergencia'),
        relationship: z.string().min(2, 'Se requiere especificar la relación'),
    }),
});

type AthleteFormData = z.infer<typeof athleteSchema>;

// Datos de ejemplo - reemplazar con llamada a la API para obtener clubes
const mockClubs = [
    { id: '1', name: 'Campeones de Velocidad' },
    { id: '2', name: 'Corredores de Élite' },
    { id: '3', name: 'Maestros de la Pista' },
];

export default function AthleteRegister() {
    const queryClient = useQueryClient();
    const idempotenceKey = nanoid()
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [submitSuccess, setSubmitSuccess] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<AthleteFormData>({
        resolver: zodResolver(athleteSchema),
    });
    const { mutate } = useMutation({
        mutationFn: async (formData: AthleteFormData) => {
            return addAthlete({
                id: crypto.randomUUID(),
                ...formData,
                idempotence_key: idempotenceKey,
                first_name: formData.firstName,
                last_name: formData.lastName,
                phone_number: formData.phone,
                date_of_birth: formData.dateOfBirth,
                gender: formData.gender,
                club: formData.clubId,
                license_number: formData.licenseNumber,
                emergency_contact_full_name: formData.emergencyContact.name,
                emergency_contact_phone_number: formData.emergencyContact.phone,
                emergency_contact_relationship: formData.emergencyContact.relationship,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["athletes"] });
            setSubmitSuccess(true);
            reset();
        },
        onError: (error: Error) => {
            setSubmitError(error.message || 'Hubo un error al enviar el formulario. Por favor intente de nuevo.');
            console.error('Error:', error);
        },
        onSettled: () => {
            setIsSubmitting(false);
        },
    });
    
    const onSubmit: SubmitHandler<AthleteFormData> = (data) => {
        setIsSubmitting(true);
        setSubmitError('');
        setSubmitSuccess(false);
        
        mutate(data);
    };

    if (submitSuccess) {
        return (
            <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-green-600 mb-4">¡Registro Exitoso!</h2>
                <p className="text-gray-700">Gracias por registrarte. Nos pondremos en contacto contigo pronto.</p>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Registro de Atletas</h1>
          
            {submitError && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                    {submitError}
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Información Personal */}
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-700">Información Personal</h2>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='name'>
                                Nombre *
                            </label>
                            <input
                                {...register('firstName')}
                                className="w-full input-primary"
                                placeholder="Juan"
                            />
                            {errors.firstName && (
                                <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='lastname'>
                                Apellido *
                            </label>
                            <input
                                {...register('lastName')}
                                className="w-full input-primary"
                                placeholder="Pérez"
                            />
                            {errors.lastName && (
                                <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='email'>
                                Correo Electrónico *
                            </label>
                            <input
                                type="email"
                                {...register('email')}
                                className="w-full input-primary"
                                placeholder="juan.perez@ejemplo.com"
                            />
                            {errors.email && (
                                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='phone'>
                                Teléfono *
                            </label>
                            <input
                                type="tel"
                                {...register('phone')}
                                className="w-full input-primary"
                                placeholder="+52 55 1234 5678"
                            />
                            {errors.phone && (
                                <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='dateOfBirth'>
                                Fecha de Nacimiento *
                            </label>
                            <input
                                type="date"
                                {...register('dateOfBirth')}
                                className="w-full input-primary"
                            />
                            {errors.dateOfBirth && (
                                <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='gender'>
                                Género *
                            </label>
                            <select
                                {...register('gender')}
                                className="w-full input-primary"
                                defaultValue=""
                            >
                                <option value="" disabled>Seleccione género</option>
                                <option value="male">Masculino</option>
                                <option value="female">Femenino</option>
                                <option value="other">Otro</option>
                            </select>
                            {errors.gender && (
                                <p className="mt-1 text-sm text-red-600">Por favor seleccione un género</p>
                            )}
                        </div>
                    </div>

                    {/* Información del Club */}
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-700">Información del Club</h2>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='clubId'>
                                Club *
                            </label>
                            <select
                                {...register('clubId')}
                                className="w-full input-primary"
                                defaultValue=""
                            >
                                <option value="" disabled>Seleccione un club</option>
                                {mockClubs.map((club) => (
                                    <option key={club.id} value={club.id}>
                                        {club.name}
                                    </option>
                                ))}
                            </select>
                            {errors.clubId && (
                                <p className="mt-1 text-sm text-red-600">{errors.clubId.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='licenseNumber'>
                                Número de Licencia
                            </label>
                            <input
                                {...register('licenseNumber')}
                                className="w-full input-primary"
                                placeholder="Opcional"
                            />
                        </div>

                        <div className="pt-4 border-t border-gray-200">
                            <h3 className="text-md font-medium text-gray-700 mb-3">Contacto de Emergencia</h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='emergencyContact.name'>
                                        Nombre Completo *
                                    </label>
                                    <input
                                        {...register('emergencyContact.name')}
                                        className="w-full input-primary"
                                        placeholder="María González"
                                    />
                                    {errors.emergencyContact?.name && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.emergencyContact.name.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='emergencyContact.phone'>
                                        Teléfono *
                                    </label>
                                    <input
                                      
                                       type="tel"
                                        {...register('emergencyContact.phone')}
                                        className="w-full input-primary"
                                        placeholder="+52 55 8765 4321"
                                    />
                                    {errors.emergencyContact?.phone && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.emergencyContact.phone.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor='emergencyContact.relationship'>
                                        Relación *
                                    </label>
                                    <input
                                        {...register('emergencyContact.relationship')}
                                        className="w-full input-primary"
                                        placeholder="Ej: Padre, Madre, Tutor, Esposo"
                                    />
                                    {errors.emergencyContact?.relationship && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.emergencyContact.relationship.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`btn-primary w-full`}
                    >
                        {isSubmitting ? 'Enviando...' : 'Registrar Atleta'}
                    </button>
                </div>
            </form>
        </div>
    );
}