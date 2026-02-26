import React, { useRef } from 'react';
import { Upload } from 'lucide-react';

interface FileUploadProps {
  label: string;
  onFileLoaded: (content: string) => void;
  accept?: string;
  color?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  label, 
  onFileLoaded, 
  accept = ".csv",
  color = "bg-blue-100 hover:bg-blue-200"
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result;
        if (typeof text === 'string') {
          onFileLoaded(text);
        }
      };
      reader.readAsText(file);
    }
    // Reset so same file can be selected again if needed
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col mb-2">
      <input
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        ref={fileInputRef}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className={`flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-black rounded-md transition-colors ${color} border border-gray-300 shadow-sm`}
      >
        <Upload size={16} />
        {label}
      </button>
    </div>
  );
};
