
import React, { useState, useEffect } from 'react';
import { Beneficiary, Currency, Bank } from '../types';

interface BeneficiaryFormProps {
    onSave: (beneficiary: Beneficiary) => void;
    onCancel: () => void;
    existingBeneficiary: Beneficiary | null;
    banks: Bank[];
}

const BeneficiaryForm: React.FC<BeneficiaryFormProps> = ({ onSave, onCancel, existingBeneficiary, banks }) => {
    
    const initialState = {
        id: existingBeneficiary?.id || 0,
        rfc: existingBeneficiary?.rfc || '',
        name: existingBeneficiary?.name || '',
        bank: existingBeneficiary?.bank || banks[0]?.nombreCorto || '',
        accountNumber: existingBeneficiary?.accountNumber || '',
        clabe: existingBeneficiary?.clabe || '',
        cie: existingBeneficiary?.cie || '',
        reference: existingBeneficiary?.reference || '',
        currency: existingBeneficiary?.currency || Currency.PESOS,
        foreignBank: existingBeneficiary?.foreignBank || '',
        foreignAccount: existingBeneficiary?.foreignAccount || '',
        wireABA: existingBeneficiary?.wireABA || '',
        achABA: existingBeneficiary?.achABA || '',
        swift: existingBeneficiary?.swift || '',
    };
    
    const [formState, setFormState] = useState<Beneficiary>(initialState);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formState);
    };

    const isForeignCurrency = formState.currency === Currency.DOLARES || formState.currency === Currency.EUROS;

    useEffect(() => {
        if (isForeignCurrency) {
            setFormState(prev => ({
                ...prev,
                bank: '',
                accountNumber: '',
                clabe: ''
            }));
        }
    }, [isForeignCurrency]);

    return (
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Beneficiario</label>
                    <input type="text" name="name" value={formState.name} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">RFC</label>
                    <input type="text" name="rfc" value={formState.rfc} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
            </div>

            {formState.currency === Currency.PESOS && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Banco</label>
                        <input list="banks" name="bank" value={formState.bank} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                        <datalist id="banks">
                           {banks.map(b => <option key={b.clave} value={b.nombreCorto} />)}
                        </datalist>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">No. Cuenta</label>
                        <input type="text" name="accountNumber" value={formState.accountNumber} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Clabe Interbancaria</label>
                        <input type="text" name="clabe" value={formState.clabe} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">CIE</label>
                    <input type="text" name="cie" value={formState.cie} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Referencia</label>
                    <input type="text" name="reference" value={formState.reference} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
            </div>
            
            <div>
                <label className="block text-sm font-medium text-gray-700">Moneda por Defecto</label>
                <select name="currency" value={formState.currency} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                    {Object.values(Currency).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
            
            {isForeignCurrency && (
                 <div className="p-4 border-l-4 border-blue-500 bg-blue-50">
                    <h3 className="text-lg font-semibold text-blue-800 mb-2">Datos Bancarios Extranjeros</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-4">
                        <div><label className="block text-sm font-medium">Bank</label><input type="text" name="foreignBank" value={formState.foreignBank} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                        <div><label className="block text-sm font-medium">Account</label><input type="text" name="foreignAccount" value={formState.foreignAccount} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                        <div><label className="block text-sm font-medium">Wire ABA</label><input type="text" name="wireABA" value={formState.wireABA} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                        <div><label className="block text-sm font-medium">ACH ABA</label><input type="text" name="achABA" value={formState.achABA} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                        <div><label className="block text-sm font-medium">SWIFT</label><input type="text" name="swift" value={formState.swift} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    </div>
                 </div>
            )}
            
            <div className="flex justify-end space-x-4 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded-lg hover:bg-gray-300">Cancelar</button>
                <button type="submit" className="bg-green-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-green-700">Guardar Beneficiario</button>
            </div>
        </form>
    );
};

export default BeneficiaryForm;
