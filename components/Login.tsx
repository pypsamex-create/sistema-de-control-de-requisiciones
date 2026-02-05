
import React, { useState, useMemo } from 'react';
import { UserCircleIcon, LockClosedIcon } from './icons';

interface LoginProps {
    onLogin: (username: string) => void;
    users: string[];
}

const Login: React.FC<LoginProps> = ({ onLogin, users }) => {
    const [selectedUser, setSelectedUser] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isDropdownOpen, setDropdownOpen] = useState(false);
    
    const filteredUsers = useMemo(() => {
        if (!searchQuery) return users;
        return users.filter(user => user.toLowerCase().includes(searchQuery.toLowerCase()));
    }, [searchQuery, users]);

    const handleSelectUser = (user: string) => {
        setSelectedUser(user);
        setSearchQuery(user);
        setDropdownOpen(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedUser) {
            onLogin(selectedUser);
        }
    };
    
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Control de Requisiciones
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Inicia sesión para continuar
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <UserCircleIcon />
                            </div>
                            <input
                                id="user-search"
                                name="user-search"
                                type="text"
                                required
                                className="appearance-none rounded-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                placeholder="Selecciona o busca un usuario"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setSelectedUser('');
                                    setDropdownOpen(true);
                                }}
                                onFocus={() => setDropdownOpen(true)}
                                onBlur={() => setTimeout(() => setDropdownOpen(false), 150)} // Delay to allow click
                            />
                             {isDropdownOpen && filteredUsers.length > 0 && (
                                <ul className="absolute z-10 w-full bg-white border border-gray-300 mt-1 rounded-md shadow-lg max-h-60 overflow-auto">
                                    {filteredUsers.map(user => (
                                        <li
                                            key={user}
                                            className="px-4 py-2 hover:bg-indigo-50 cursor-pointer"
                                            onClick={() => handleSelectUser(user)}
                                        >
                                            {user}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <div>
                             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <LockClosedIcon />
                            </div>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                className="appearance-none rounded-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                placeholder="Contraseña (opcional)"
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={!selectedUser}
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
                        >
                            Ingresar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
