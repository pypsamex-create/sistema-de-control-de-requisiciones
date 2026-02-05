
import React, { useState } from 'react';
import { Bank } from '../types';
import { PlusIcon } from './icons';
import Modal from './Modal';

interface BankListProps {
    banks: Bank[];
    onSave: (bank: Bank) => void;
}

const BankForm: React.FC<{ onSave: (bank: Bank) => void, onCancel: () => void }> = ({ onSave, onCancel }) => {
    const [bank, setBank] = useState<Bank>({ clave: '', nombreCorto: '', razonSocial: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setBank(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(bank);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium">Clave</label>
                <input type="text" name="clave" value={bank.clave} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
            </div>
            <div>
                <label className="block text-sm font-medium">Nombre Corto (ej. 002 - BANAMEX)</label>
                <input type="text" name="nombreCorto" value={bank.nombreCorto} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
            </div>
            <div>
                <label className="block text-sm font-medium">Razón Social</label>
                <input type="text" name="razonSocial" value={bank.razonSocial} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
            </div>
            <div className="flex justify-end gap-2">
                <button type="button" onClick={onCancel} className="bg-gray-200 px-4 py-2 rounded-md">Cancelar</button>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md">Guardar</button>
            </div>
        </form>
    );
};

const BankList: React.FC<BankListProps> = ({ banks, onSave }) => {
    const [isFormOpen, setFormOpen] = useState(false);

    const handleSaveBank = (bank: Bank) => {
        onSave(bank);
        setFormOpen(false);
    };
    
    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                 <button onClick={() => setFormOpen(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md">
                    <PlusIcon />
                    Agregar Banco
                </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
                <table className="min-w-full bg-white border border-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clave</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre Corto</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Razón Social</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {banks.map(bank => (
                            <tr key={bank.clave}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{bank.clave}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{bank.nombreCorto}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{bank.razonSocial}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isFormOpen && (
                <Modal title="Agregar Nuevo Banco" onClose={() => setFormOpen(false)}>
                    <BankForm onSave={handleSaveBank} onCancel={() => setFormOpen(false)} />
                </Modal>
            )}
        </div>
    );
};

export default BankList;
