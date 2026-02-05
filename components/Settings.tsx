
import React, { useState } from 'react';

interface Users {
    reviewers: string[];
    approvers1: string[];
    approvers2: string[];
    creators: string[];
}

interface SettingsProps {
    currentUsers: Users;
    onSave: (users: Users) => void;
}

const Settings: React.FC<SettingsProps> = ({ currentUsers, onSave }) => {
    const [reviewers, setReviewers] = useState(currentUsers.reviewers.join(', '));
    const [approvers1, setApprovers1] = useState(currentUsers.approvers1.join(', '));
    const [approvers2, setApprovers2] = useState(currentUsers.approvers2.join(', '));
    const [creators, setCreators] = useState(currentUsers.creators.join(', '));

    const handleSave = () => {
        const parse = (str: string) => str.split(',').map(s => s.trim()).filter(Boolean);
        onSave({
            reviewers: parse(reviewers),
            approvers1: parse(approvers1),
            approvers2: parse(approvers2),
            creators: parse(creators),
        });
        alert('Configuración guardada.');
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-3">Revisan y Autorizan</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Revisa</label>
                        <input type="text" value={reviewers} onChange={e => setReviewers(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" placeholder="JLM, ABC, ..." />
                        <p className="text-xs text-gray-500 mt-1">Nombres separados por comas.</p>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Autoriza 1</label>
                        <input type="text" value={approvers1} onChange={e => setApprovers1(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" placeholder="JLM, XYZ, ..." />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Autoriza 2</label>
                        <input type="text" value={approvers2} onChange={e => setApprovers2(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" placeholder="LPG, ..." />
                    </div>
                </div>
            </div>
             <div>
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-3">Elaboran Requisiciones</h3>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Usuarios</label>
                    <textarea value={creators} onChange={e => setCreators(e.target.value)} rows={4} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" placeholder="NSC, DLM, MGO, ..."></textarea>
                     <p className="text-xs text-gray-500 mt-1">Nombres separados por comas.</p>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                 <button onClick={handleSave} className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">
                    Guardar Cambios
                </button>
            </div>
        </div>
    );
};

export default Settings;
