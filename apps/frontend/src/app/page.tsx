import { FileUploader } from '@/components/FileUploader';
import { QuestionForm } from '@/components/QuestionForm';
import UploadedDataPanel from '@/components/UploadedDataPanel';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Document Q&A System
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Upload your documents and ask questions to get instant answers powered by AI
          </p>
        </div>

        <div className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <FileUploader />
            <QuestionForm />
          </div>
          <UploadedDataPanel />
        </div>
      </div>
    </main>
  );
}
