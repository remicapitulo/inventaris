import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Save, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useData } from '@/contexts/DataContext';
import { toast } from '@/components/ui/use-toast';

const Pengaturan = () => {
    const { settings: initialSettings, updateSettings } = useData();
    const [settings, setSettings] = useState(initialSettings);
    const [logoFile, setLogoFile] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setSettings(initialSettings);
    }, [initialSettings]);

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setLogoFile(e.target.files[0]);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!settings) return;
        setSaving(true);
        try {
            await updateSettings(settings, logoFile);
            setLogoFile(null);
            toast({ title: "Berhasil", description: "Pengaturan berhasil disimpan." });
        } catch (error) {
            toast({ title: "Gagal Menyimpan Pengaturan", description: error.message, variant: "destructive" });
        } finally {
            setSaving(false);
        }
    };

    if (!settings) {
        return <div>Memuat pengaturan...</div>;
    }

    return (
        <>
            <Helmet>
                <title>Pengaturan - SIMINSA</title>
                <meta name="description" content="Kelola pengaturan aplikasi SIMINSA" />
            </Helmet>

            <div className="space-y-6">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                    <h1 className="text-3xl font-bold text-gray-800">Pengaturan</h1>
                    <p className="text-gray-600 mt-2">Kelola informasi sekolah untuk laporan</p>
                </motion.div>

                <Card className="card-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Settings className="w-5 h-5 text-blue-600" />
                            <span>Informasi Sekolah</span>
                        </CardTitle>
                        <CardDescription>Informasi ini akan digunakan sebagai kop surat pada semua laporan.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="nama_sekolah">Nama Sekolah</Label>
                                <Input id="nama_sekolah" value={settings.nama_sekolah || ''} onChange={e => setSettings({...settings, nama_sekolah: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="alamat_sekolah">Alamat Sekolah</Label>
                                <Input id="alamat_sekolah" value={settings.alamat_sekolah || ''} onChange={e => setSettings({...settings, alamat_sekolah: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="logo">Logo Sekolah</Label>
                                <div className="flex items-center space-x-4">
                                    {settings.logo_url && <img src={settings.logo_url} alt="Logo Sekolah" className="w-20 h-20 object-contain border p-1 rounded-md" />}
                                    <Input id="logo" type="file" onChange={handleFileChange} className="max-w-xs" />
                                </div>
                                {logoFile && <p className="text-sm text-gray-500">File baru: {logoFile.name}</p>}
                            </div>

                            <div className="flex justify-end">
                                <Button type="submit" className="btn-primary" disabled={saving}>
                                    <Save className="w-4 h-4 mr-2" />
                                    {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
};

export default Pengaturan;