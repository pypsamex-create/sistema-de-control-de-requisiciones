
import React, { useState } from 'react';
import { Classification } from '../types';
import { PlusIcon, PencilIcon, TrashIcon } from './icons';
import Modal from './Modal';

interface ClassificationListProps {
    classifications: Classification[];
    onSave: (classification: Classification) => void;
    onDelete: (id: string) => void;
}

const ClassificationForm: React.FC<{
    onSave: (classification: Classification) => void;
    onCancel: () => void;
    existingClassification: Classification | null;
}> = ({ onSave, onCancel, existingClassification }) => {
    const [classification, setClassification] = useState<Classification>(
        existingClassification || { id: '', name: '' }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setClassification(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(classification);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium">ID</label>
                <input type="text" name="id" value={classification.id} onChange={handleChange} required disabled={!!existingClassification} className="mt-1 block w-full p-2 border border-gray-300 rounded-md disabled:bg-gray-100" />
            </div>
            <div>
                <label className="block text-sm font-medium">Nombre</label>
                <input type="text" name="name" value={classification.name} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
            </div>
            <div className="flex justify-end gap-2">
                <button type="button" onClick={onCancel} className="bg-gray-200 px-4 py-2 rounded-md">Cancelar</button>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md">Guardar</button>
            </div>
        </form>
    );
};

const ClassificationList: React.FC<ClassificationListProps> = ({ classifications, onSave, onDelete }) => {
    const [isFormOpen, setFormOpen] = useState(false);
    const [editingClassification, setEditingClassification] = useState<Classification | null>(null);

    const handleSave = (classification: Classification) => {
        onSave(classification);
        closeForm();
    };

    const openForm = (classification: Classification | null = null) => {
        setEditingClassification(classification);
        setFormOpen(true);
    };

    const closeForm = () => {
        setEditingClassification(null);
        setFormOpen(false);
    };
    
    return (
        <div className="space-y-4">
             <div className="flex justify-end">
                 <button onClick={() => openForm(null)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md">
                    <PlusIcon />
                    Agregar Clasificación
                </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
                <table className="min-w-full bg-white border border-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {classifications.map(c => (
                            <tr key={c.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{c.id}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{c.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex items-center space-x-4">
                                        <button onClick={() => openForm(c)} title="Editar" className="text-indigo-600 hover:text-indigo-900"><PencilIcon /></button>
                                        <button onClick={() => onDelete(c.id)} title="Eliminar" className="text-red-600 hover:text-red-900"><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             {isFormOpen && (
                <Modal title={editingClassification ? "Editar Clasificación" : "Nueva Clasificación"} onClose={closeForm}>
                    <ClassificationForm onSave={handleSave} onCancel={closeForm} existingClassification={editingClassification} />
                </Modal>
            )}
        </div>
    );
};

export default ClassificationList;
