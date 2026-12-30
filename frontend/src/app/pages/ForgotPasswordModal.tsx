import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '../components/ui/dialog';
import { olvideClave } from '../../services/api';

interface ForgotPasswordModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ForgotPasswordModal({
                                        open,
                                        onOpenChange,
                                    }: ForgotPasswordModalProps) {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError('');
            setSuccess('');

            await olvideClave(email);

            setSuccess(
                'Te enviamos un correo con las instrucciones para recuperar tu contraseña.'
            );
            setEmail('');

        } catch (error: unknown) {

            if (error instanceof Error) {
                setError(error.message);
            } else {
                setError(
                    'Ocurrió un error al intentar recuperar la contraseña.'
                );
                setEmail('');
            }

        } finally {
            setLoading(false);
        }
    };

    const handleOpenChange = (value: boolean) => {
        if (!value) {
            setEmail('');
            setError('');
            setSuccess('');
        }

        onOpenChange(value);
    };

    return (
        <Dialog
            open={open}
            onOpenChange={handleOpenChange}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        Recuperar contraseña
                    </DialogTitle>

                    <DialogDescription>
                        Ingresá tu correo electrónico y te enviaremos las instrucciones para recuperar tu contraseña.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                >
                    {error && (
                        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-600">
                            {success}
                        </div>
                    )}

                    <div>
                        <Label htmlFor="forgot-email">
                            Correo electrónico
                        </Label>

                        <Input
                            id="forgot-email"
                            type="email"
                            placeholder="tu@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={loading}
                            className="mt-1"
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#2563EB] hover:bg-[#1D4ED8]"
                    >
                        {loading
                            ? 'Enviando...'
                            : 'Recuperar contraseña'}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}