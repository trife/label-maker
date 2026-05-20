import { useDesigner } from './hooks/useDesigner.js'
import StepNav from './components/shared/StepNav.jsx'
import LabelSetup from './components/steps/LabelSetup.jsx'
import CsvImport from './components/steps/CsvImport.jsx'
import LabelDesigner from './components/steps/LabelDesigner.jsx'
import ExportStep from './components/steps/ExportStep.jsx'

export default function App() {
  const designer = useDesigner()
  const { currentStep, setCurrentStep } = designer

  return (
    <div className="app">
      <header className="app-header">
        <h1>Label Maker</h1>
        <p className="app-subtitle">Design and print custom labels from CSV data</p>
      </header>

      <StepNav currentStep={currentStep} onStep={setCurrentStep} />

      <main className="app-main">
        {currentStep === 0 && (
          <CsvImport
            csvData={designer.csvData}
            setCsvData={designer.setCsvData}
            onNext={() => setCurrentStep(1)}
          />
        )}
        {currentStep === 1 && (
          <LabelSetup
            labelSize={designer.labelSize}
            setLabelSize={designer.setLabelSize}
            onLoadTemplate={designer.loadTemplate}
            onNext={() => setCurrentStep(2)}
            onBack={() => setCurrentStep(0)}
          />
        )}
        {currentStep === 2 && (
          <LabelDesigner
            labelSize={designer.labelSize}
            fields={designer.fields}
            selectedFieldId={designer.selectedFieldId}
            setSelectedFieldId={designer.setSelectedFieldId}
            selectedField={designer.selectedField}
            csvData={designer.csvData}
            gridEnabled={designer.gridEnabled}
            setGridEnabled={designer.setGridEnabled}
            previewRowIndex={designer.previewRowIndex}
            setPreviewRowIndex={designer.setPreviewRowIndex}
            placingFieldType={designer.placingFieldType}
            startPlacingText={designer.startPlacingText}
            startPlacingQr={designer.startPlacingQr}
            cancelPlacing={designer.cancelPlacing}
            placeField={designer.placeField}
            updateField={designer.updateField}
            deleteField={designer.deleteField}
            onNext={() => setCurrentStep(3)}
            onBack={() => setCurrentStep(1)}
          />
        )}
        {currentStep === 3 && (
          <ExportStep
            labelSize={designer.labelSize}
            fields={designer.fields}
            csvData={designer.csvData}
            onBack={() => setCurrentStep(2)}
          />
        )}
      </main>
    </div>
  )
}
