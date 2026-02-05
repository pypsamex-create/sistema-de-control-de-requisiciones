
import React from 'react';
import { Beneficiary } from '../types';
import { PencilIcon, TrashIcon, UserPlusIcon } from './icons';

interface BeneficiaryManagementProps {
    beneficiaries: Beneficiary[];
    onAdd: () => void;
    onEdit: (beneficiary: Beneficiary) => void;
    onDelete: (id: number) => void;
}

const BeneficiaryManagement: React.FC<BeneficiaryManagementProps> = ({ beneficiaries, onAdd, onEdit, onDelete }) => {
    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Gestión de Beneficiarios</h2>
                <button
                    onClick={onAdd}
                    className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:bg-blue-700 transition duration-300"
                >
                    <UserPlusIcon />
                    Nuevo Beneficiario
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {['ID', 'Nombre', 'RFC', 'Banco', 'Moneda', 'Acciones'].map(header => (
                                <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {beneficiaries.map(b => (
                            <tr key={b.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{b.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{b.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{b.rfc}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{b.bank || b.foreignBank}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{b.currency}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex items-center space-x-4">
                                        <button onClick={() => onEdit(b)} title="Editar" className="text-indigo-600 hover:text-indigo-900"><PencilIcon /></button>
                                        <button onClick={() => onDelete(b.id)} title="Eliminar" className="text-red-600 hover:text-red-900"><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {beneficiaries.length === 0 && <p className="text-center text-gray-500 mt-4">No hay beneficiarios registrados.</p>}
        </div>
    );
};

export default BeneficiaryManagement;
