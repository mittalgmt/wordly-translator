from django.shortcuts import render
from rest_framework.decorators import api_view, parser_classes
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView
from django.core.exceptions import ValidationError
from django.http import FileResponse, HttpResponse
from transformers import MarianMTModel, MarianTokenizer
import torch
import pdfplumber
import docx
import csv
import io
import os
from io import BytesIO
from reportlab.pdfgen import canvas
import magic
import speech_recognition as sr
from gtts import gTTS
import pytesseract
from PIL import Image
import tempfile
import whisper
from pydub import AudioSegment
import uuid
from django.conf import settings
from transformers import AutoTokenizer
from transformers import AutoModelForSeq2SeqLM

# Supported languages
SUPPORTED_LANGUAGES = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'hi': 'Hindi'
}

# Mapping of language pairs to translation models
MODEL_MAP = {
    ("en", "es"): "mhhgf/EN-ES_FineTuneModel",
    ("en", "de"): "mhhgf/EN-DE_FineTuneModel",
    ("en", "fr"): "mhhgf/EN-FR_FineTuneModel",
    ("en", "hi"): "mhhgf/finetunemodelen-hi",
    
}

# Load tokenizer and model based on language pair
# Load the model and tokenizer from Hugging Face
def load_model(source_lang, target_lang):
    model_key = (source_lang, target_lang)
    model_name = MODEL_MAP.get(model_key)
    if not model_name:
        raise ValueError(f"No model found for translation from {source_lang} to {target_lang}.")

    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
    return model, tokenizer

# Translate text chunked for large input
from transformers import MarianMTModel, MarianTokenizer
from django.conf import settings

def translate_text_chunked(text, src_lang, tgt_lang, chunk_size=512):
    model_name = MODEL_MAP.get((src_lang, tgt_lang))
    if not model_name:
        raise ValidationError("Unsupported language pair")

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    # ✅ Load using token if provided (for private model access)
    hf_token = getattr(settings, 'HF_AUTH_TOKEN', None)
    tokenizer = MarianTokenizer.from_pretrained(model_name, use_auth_token=hf_token)
    model = MarianMTModel.from_pretrained(model_name, use_auth_token=hf_token).to(device)

    chunks = [text[i:i + chunk_size] for i in range(0, len(text), chunk_size)]
    translated = []

    for chunk in chunks:
        inputs = tokenizer(chunk, return_tensors="pt", truncation=True).to(device)
        outputs = model.generate(**inputs)
        translated.append(tokenizer.decode(outputs[0], skip_special_tokens=True))

    return " ".join(translated)

# Translator API View
class TranslatorView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"message": "✅ Translator service is available to all."})

# Text-to-text translation API
@api_view(['POST'])

def text_to_text_translation(request):
    text = request.data.get("text")
    target_lang = request.data.get("target_lang", "hi")  # Default: Hindi
    source_lang = request.data.get("source_lang", "en")  # Default: English

    if not text:
        return Response({"error": "❌ No text provided."}, status=400)

    # Validate input languages
    if source_lang not in SUPPORTED_LANGUAGES or target_lang not in SUPPORTED_LANGUAGES:
        return Response({"error": "❌ Unsupported language pair."}, status=400)

    try:
        translated_text = translate_text_chunked(text, source_lang, target_lang)
    except Exception as e:
        print("Translation error:", str(e))  # Optionally, use proper logging
        return Response({"error": "❌ Failed to translate text."}, status=500)
    
    return Response({"translated_text": translated_text})


@api_view(['POST'])
@parser_classes([MultiPartParser])
def document_translation(request):
    try:
        if 'file' not in request.FILES:
            return Response({"error": "No file provided"}, status=400)

        file = request.FILES['file']
        source_lang = request.data.get('source_lang', 'en')
        target_lang = request.data.get('target_lang', 'es')

        validate_languages(source_lang, target_lang)

        text = extract_text(file)
        if not text.strip():
            return Response({"error": "Empty or unreadable file"}, status=400)

        translated_text = translate_text_chunked(text, source_lang, target_lang)

        file_ext = file.name.split('.')[-1].lower()
        if file_ext == 'pdf':
            return create_pdf_response(translated_text, file.name, target_lang)
        elif file_ext == 'docx':
            return create_docx_response(translated_text, file.name, target_lang)
        else:
            return create_text_response(translated_text, file.name, target_lang)
    except ValidationError as e:
        return Response({"error": str(e)}, status=400)
    except Exception as e:
        return Response({"error": f"Processing failed: {str(e)}"}, status=500)

def extract_text(file):
    ext = file.name.split('.')[-1].lower()
    if ext == "pdf":
        with pdfplumber.open(file) as pdf:
            return "\n".join([page.extract_text() for page in pdf.pages if page.extract_text()])
    elif ext == "docx":
        doc = docx.Document(file)
        return "\n".join([para.text for para in doc.paragraphs])
    elif ext == "csv":
        return csv_to_text(file.read().decode("utf-8"))
    elif ext == "txt":
        return file.read().decode("utf-8")
    else:
        raise ValidationError("Unsupported file format")

def csv_to_text(csv_data):
    reader = csv.reader(io.StringIO(csv_data))
    return "\n".join([", ".join(row) for row in reader])

def translate_text_chunked(text, src_lang, tgt_lang, chunk_size=512):
    model_name = MODEL_MAP.get((src_lang, tgt_lang))
    if not model_name:
        raise ValidationError("Unsupported language pair")

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    tokenizer = MarianTokenizer.from_pretrained(model_name)
    model = MarianMTModel.from_pretrained(model_name).to(device)

    chunks = [text[i:i + chunk_size] for i in range(0, len(text), chunk_size)]
    translated = []
    
    for chunk in chunks:
        inputs = tokenizer(chunk, return_tensors="pt", truncation=True).to(device)
        outputs = model.generate(**inputs)
        translated.append(tokenizer.decode(outputs[0], skip_special_tokens=True))

    return " ".join(translated)

def create_text_response(content, original_name, target_lang):
    filename = f"translated_{target_lang}_{original_name}.txt"
    response = HttpResponse(content, content_type="text/plain; charset=utf-8")
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    return response

def create_pdf_response(content, original_name, target_lang):
    buffer = BytesIO()
    p = canvas.Canvas(buffer)
    p.drawString(100, 800, content)
    p.showPage()
    p.save()
    buffer.seek(0)
    return FileResponse(buffer, as_attachment=True, filename=f"translated_{target_lang}_{original_name}.pdf", content_type="application/pdf")

def create_docx_response(content, original_name, target_lang):
    buffer = BytesIO()
    doc = docx.Document()
    doc.add_paragraph(content)
    doc.save(buffer)
    buffer.seek(0)
    return FileResponse(buffer, as_attachment=True, filename=f"translated_{target_lang}_{original_name}.docx", content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document")

def validate_languages(src, tgt):
    if src not in SUPPORTED_LANGUAGES or tgt not in SUPPORTED_LANGUAGES:
        raise ValidationError("Unsupported language code")
    if (src, tgt) not in MODEL_MAP:
        raise ValidationError("Unsupported language pair")


@api_view(['POST'])
def speech_to_text(request):
    try:
        if 'audio' not in request.FILES:
            return Response({"error": "No audio file provided"}, status=400)

        if "target_lang" not in request.data:
            return Response({"error": "Target language not provided"}, status=400)

        audio_file = request.FILES['audio']
        target_lang = request.data["target_lang"]

        # Convert the uploaded audio to WAV format (if needed)
        converted_audio_path = convert_audio_to_wav(audio_file)

        # Step 1: Convert Audio to Text (Whisper)
        transcription = transcribe_audio(converted_audio_path)

        # Step 2: Translate Transcription
        translated_text = translate_text_chunked(transcription, 'en', target_lang)

        return Response({
            "original_text": transcription,
            "translated_text": translated_text
        })

    except ValidationError as e:
        return Response({"error": str(e)}, status=400)
    except Exception as e:
        return Response({"error": f"Processing failed: {str(e)}"}, status=500)

def convert_audio_to_wav(audio_file):
    """ Convert any audio format to WAV using pydub """
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_wav:
            audio = AudioSegment.from_file(audio_file)  # Auto-detect format
            audio = audio.set_frame_rate(16000).set_channels(1)  # Standardize format for Whisper
            audio.export(temp_wav.name, format="wav")  # Convert to WAV
            return temp_wav.name  # Return path of converted file
    except Exception as e:
        raise Exception(f"Audio conversion failed: {str(e)}")

def transcribe_audio(file_path):
    """ Transcribe audio using OpenAI Whisper """
    model = whisper.load_model("base")  # Load Whisper model
    result = model.transcribe(file_path)
    return result["text"]


@api_view(['POST'])
def text_to_speech(request):
    try:
        # Get input parameters
        text = request.data.get("text")
        source_lang = request.data.get("source_lang", "en")
        target_lang = request.data.get("target_lang", "es")

        if not text:
            return Response({"error": "Text is required"}, status=400)

        # Create media directory if it doesn't exist
        if not os.path.exists(settings.MEDIA_ROOT):
            os.makedirs(settings.MEDIA_ROOT)

        # Translation
        model_name = f'Helsinki-NLP/opus-mt-{source_lang}-{target_lang}'
        try:
            tokenizer = MarianTokenizer.from_pretrained(model_name)
            model = MarianMTModel.from_pretrained(model_name)
        except Exception as e:
            return Response({"error": f"Translation not supported for {source_lang}-{target_lang}: {str(e)}"}, status=400)

        # Process translation
        translated = model.generate(**tokenizer([text], return_tensors="pt", padding=True))
        translated_text = tokenizer.decode(translated[0], skip_special_tokens=True)

        # Generate original audio
        original_filename = f"original_{uuid.uuid4()}.mp3"
        original_path = os.path.join(settings.MEDIA_ROOT, original_filename)
        try:
            tts_original = gTTS(text=text, lang=source_lang)
            tts_original.save(original_path)
        except Exception as e:
            return Response({"error": f"Original audio generation failed: {str(e)}"}, status=500)

        # Generate translated audio
        translated_filename = f"translated_{uuid.uuid4()}.mp3"
        translated_path = os.path.join(settings.MEDIA_ROOT, translated_filename)
        try:
            tts_translated = gTTS(text=translated_text, lang=target_lang)
            tts_translated.save(translated_path)
        except Exception as e:
            # Clean up original audio if translated audio fails
            if os.path.exists(original_path):
                os.remove(original_path)
            return Response({"error": f"Translated audio generation failed: {str(e)}"}, status=500)

        return Response({
            "original_audio": f"{settings.MEDIA_URL}{original_filename}",
            "translated_audio": f"{settings.MEDIA_URL}{translated_filename}",
            "translated_text": translated_text
        })

    except Exception as e:
        return Response({"error": f"Processing failed: {str(e)}"}, status=500)
    


@api_view(['POST'])
@parser_classes([MultiPartParser])
def image_to_text(request):
    try:
        if 'image' not in request.FILES:
            return Response({"error": "No image file provided"}, status=400)

        file = request.FILES['image']
        source_lang = request.data.get('source_lang', 'en')
        target_lang = request.data.get('target_lang', 'fr')

        # Open the image
        image = Image.open(file)
        
        # Perform OCR to extract text
        extracted_text = pytesseract.image_to_string(image, lang=source_lang)
        
        if not extracted_text.strip():
            return Response({"error": "No readable text found in image"}, status=400)

        # Translate extracted text
        translated_text = translate_text_chunked(extracted_text, source_lang, target_lang)

        return Response({"original_text": extracted_text, "translated_text": translated_text})
    except Exception as e:
        return Response({"error": f"Processing failed: {str(e)}"}, status=500)

# from django.shortcuts import render
# from rest_framework.decorators import api_view, parser_classes
# from rest_framework.response import Response
# from rest_framework.parsers import MultiPartParser
# from rest_framework.permissions import AllowAny
# from rest_framework.views import APIView
# from django.core.exceptions import ValidationError
# from django.http import FileResponse, HttpResponse
# from transformers import MarianMTModel, MarianTokenizer
# import torch
# import pdfplumber
# import docx
# import csv
# import io
# import os
# from io import BytesIO
# from reportlab.pdfgen import canvas
# import magic
# import speech_recognition as sr
# from gtts import gTTS
# import pytesseract
# from PIL import Image
# import tempfile
# import whisper
# from pydub import AudioSegment
# import uuid
# from django.conf import settings
# from transformers import AutoTokenizer
# from transformers import AutoModelForSeq2SeqLM

# # Supported languages
# SUPPORTED_LANGUAGES = {
#     'en': 'English',
#     'es': 'Spanish',
#     'fr': 'French',
#     'de': 'German',
#     'hi': 'Hindi'
# }

# # Mapping of language pairs to translation models
# from rest_framework.decorators import api_view
# from rest_framework.response import Response
# from rest_framework.views import APIView
# from rest_framework.permissions import AllowAny
# from django.core.exceptions import ValidationError
# from transformers import MarianMTModel, MarianTokenizer, AutoTokenizer, AutoModelForSeq2SeqLM
# import torch
# import os

# # Map for supported MarianMT directions
# MARIAN_MODEL_MAP = {
#     ("en", "es"): "Helsinki-NLP/opus-mt-en-es",
#     ("es", "en"): "Helsinki-NLP/opus-mt-es-en",
#     ("en", "fr"): "Helsinki-NLP/opus-mt-en-fr",
#     ("fr", "en"): "Helsinki-NLP/opus-mt-fr-en",
# }

# LOCAL_MODEL_PATH = './Models/en-hi'
# SOURCE_SPM = 'source.spm'
# TARGET_SPM = 'target.spm'

# en_hi_model = None
# en_hi_tokenizer = None

# def load_en_hi_model():
#     global en_hi_model, en_hi_tokenizer
#     if not en_hi_model or not en_hi_tokenizer:
#         en_hi_tokenizer = AutoTokenizer.from_pretrained(
#             LOCAL_MODEL_PATH,
#             use_fast=False,
#             src_spm=os.path.join(LOCAL_MODEL_PATH, SOURCE_SPM),
#             tgt_spm=os.path.join(LOCAL_MODEL_PATH, TARGET_SPM),
#         )
#         en_hi_model = AutoModelForSeq2SeqLM.from_pretrained(LOCAL_MODEL_PATH)
#     return en_hi_model, en_hi_tokenizer

# def load_marian_model(source, target):
#     model_name = MARIAN_MODEL_MAP.get((source, target))
#     if not model_name:
#         raise ValidationError("Unsupported language pair")
#     tokenizer = MarianTokenizer.from_pretrained(model_name)
#     model = MarianMTModel.from_pretrained(model_name)
#     return model, tokenizer

# def translate_text(text, source_lang, target_lang):
#     if source_lang == "en" and target_lang == "hi":
#         model, tokenizer = load_en_hi_model()
#     elif (source_lang, target_lang) in MARIAN_MODEL_MAP:
#         model, tokenizer = load_marian_model(source_lang, target_lang)
#     else:
#         raise ValidationError("Unsupported language pair")

#     device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
#     model.to(device)
#     inputs = tokenizer(text, return_tensors="pt", truncation=True, padding=True).to(device)
#     outputs = model.generate(**inputs)
#     return tokenizer.decode(outputs[0], skip_special_tokens=True)

# @api_view(['POST'])
# def text_to_text_translation(request):
#     data = request.data
#     text = data.get("text", "")
#     source = data.get("source_lang", "en")
#     target = data.get("target_lang", "hi")

#     if not text:
#         return Response({"error": "No text provided"}, status=400)
    
#     try:
#         translated = translate_text(text, source, target)
#         return Response({"translated_text": translated})
#     except ValidationError as ve:
#         return Response({"error": str(ve)}, status=400)
#     except Exception as e:
#         print("Translation error:", str(e))
#         return Response({"error": "Internal server error"}, status=500)

# class HealthCheck(APIView):
#     permission_classes = [AllowAny]
#     def get(self, request):
#         return Response({"status": "ok"})


# @api_view(['POST'])
# @parser_classes([MultiPartParser])
# def document_translation(request):
#     try:
#         if 'file' not in request.FILES:
#             return Response({"error": "No file provided"}, status=400)

#         file = request.FILES['file']
#         source_lang = request.data.get('source_lang', 'en')
#         target_lang = request.data.get('target_lang', 'es')

#         validate_languages(source_lang, target_lang)

#         text = extract_text(file)
#         if not text.strip():
#             return Response({"error": "Empty or unreadable file"}, status=400)

#         translated_text = translate_text_chunked(text, source_lang, target_lang)

#         file_ext = file.name.split('.')[-1].lower()
#         if file_ext == 'pdf':
#             return create_pdf_response(translated_text, file.name, target_lang)
#         elif file_ext == 'docx':
#             return create_docx_response(translated_text, file.name, target_lang)
#         else:
#             return create_text_response(translated_text, file.name, target_lang)
#     except ValidationError as e:
#         return Response({"error": str(e)}, status=400)
#     except Exception as e:
#         return Response({"error": f"Processing failed: {str(e)}"}, status=500)

# def extract_text(file):
#     ext = file.name.split('.')[-1].lower()
#     if ext == "pdf":
#         with pdfplumber.open(file) as pdf:
#             return "\n".join([page.extract_text() for page in pdf.pages if page.extract_text()])
#     elif ext == "docx":
#         doc = docx.Document(file)
#         return "\n".join([para.text for para in doc.paragraphs])
#     elif ext == "csv":
#         return csv_to_text(file.read().decode("utf-8"))
#     elif ext == "txt":
#         return file.read().decode("utf-8")
#     else:
#         raise ValidationError("Unsupported file format")

# def csv_to_text(csv_data):
#     reader = csv.reader(io.StringIO(csv_data))
#     return "\n".join([", ".join(row) for row in reader])

# def translate_text_chunked(text, src_lang, tgt_lang, chunk_size=512):
#     model_name = MARIAN_MODEL_MAP.get((src_lang, tgt_lang))
#     if not model_name:
#         raise ValidationError("Unsupported language pair")

#     device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
#     tokenizer = MarianTokenizer.from_pretrained(model_name)
#     model = MarianMTModel.from_pretrained(model_name).to(device)

#     chunks = [text[i:i + chunk_size] for i in range(0, len(text), chunk_size)]
#     translated = []
    
#     for chunk in chunks:
#         inputs = tokenizer(chunk, return_tensors="pt", truncation=True).to(device)
#         outputs = model.generate(**inputs)
#         translated.append(tokenizer.decode(outputs[0], skip_special_tokens=True))

#     return " ".join(translated)

# def create_text_response(content, original_name, target_lang):
#     filename = f"translated_{target_lang}_{original_name}.txt"
#     response = HttpResponse(content, content_type="text/plain; charset=utf-8")
#     response["Content-Disposition"] = f'attachment; filename="{filename}"'
#     return response

# def create_pdf_response(content, original_name, target_lang):
#     buffer = BytesIO()
#     p = canvas.Canvas(buffer)
#     p.drawString(100, 800, content)
#     p.showPage()
#     p.save()
#     buffer.seek(0)
#     return FileResponse(buffer, as_attachment=True, filename=f"translated_{target_lang}_{original_name}.pdf", content_type="application/pdf")

# def create_docx_response(content, original_name, target_lang):
#     buffer = BytesIO()
#     doc = docx.Document()
#     doc.add_paragraph(content)
#     doc.save(buffer)
#     buffer.seek(0)
#     return FileResponse(buffer, as_attachment=True, filename=f"translated_{target_lang}_{original_name}.docx", content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document")

# def validate_languages(src, tgt):
#     if src not in SUPPORTED_LANGUAGES or tgt not in SUPPORTED_LANGUAGES:
#         raise ValidationError("Unsupported language code")
#     if (src, tgt) not in MARIAN_MODEL_MAP:
#         raise ValidationError("Unsupported language pair")


# @api_view(['POST'])
# def speech_to_text(request):
#     try:
#         if 'audio' not in request.FILES:
#             return Response({"error": "No audio file provided"}, status=400)

#         if "target_lang" not in request.data:
#             return Response({"error": "Target language not provided"}, status=400)

#         audio_file = request.FILES['audio']
#         target_lang = request.data["target_lang"]

#         # Convert the uploaded audio to WAV format (if needed)
#         converted_audio_path = convert_audio_to_wav(audio_file)

#         # Step 1: Convert Audio to Text (Whisper)
#         transcription = transcribe_audio(converted_audio_path)

#         # Step 2: Translate Transcription
#         translated_text = translate_text_chunked(transcription, 'en', target_lang)

#         return Response({
#             "original_text": transcription,
#             "translated_text": translated_text
#         })

#     except ValidationError as e:
#         return Response({"error": str(e)}, status=400)
#     except Exception as e:
#         return Response({"error": f"Processing failed: {str(e)}"}, status=500)

# def convert_audio_to_wav(audio_file):
#     """ Convert any audio format to WAV using pydub """
#     try:
#         with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_wav:
#             audio = AudioSegment.from_file(audio_file)  # Auto-detect format
#             audio = audio.set_frame_rate(16000).set_channels(1)  # Standardize format for Whisper
#             audio.export(temp_wav.name, format="wav")  # Convert to WAV
#             return temp_wav.name  # Return path of converted file
#     except Exception as e:
#         raise Exception(f"Audio conversion failed: {str(e)}")

# def transcribe_audio(file_path):
#     """ Transcribe audio using OpenAI Whisper """
#     model = whisper.load_model("base")  # Load Whisper model
#     result = model.transcribe(file_path)
#     return result["text"]


# @api_view(['POST'])
# def text_to_speech(request):
#     try:
#         # Get input parameters
#         text = request.data.get("text")
#         source_lang = request.data.get("source_lang", "en")
#         target_lang = request.data.get("target_lang", "es")

#         if not text:
#             return Response({"error": "Text is required"}, status=400)

#         # Create media directory if it doesn't exist
#         if not os.path.exists(settings.MEDIA_ROOT):
#             os.makedirs(settings.MEDIA_ROOT)

#         # Translation
#         model_name = f'Helsinki-NLP/opus-mt-{source_lang}-{target_lang}'
#         try:
#             tokenizer = MarianTokenizer.from_pretrained(model_name)
#             model = MarianMTModel.from_pretrained(model_name)
#         except Exception as e:
#             return Response({"error": f"Translation not supported for {source_lang}-{target_lang}: {str(e)}"}, status=400)

#         # Process translation
#         translated = model.generate(**tokenizer([text], return_tensors="pt", padding=True))
#         translated_text = tokenizer.decode(translated[0], skip_special_tokens=True)

#         # Generate original audio
#         original_filename = f"original_{uuid.uuid4()}.mp3"
#         original_path = os.path.join(settings.MEDIA_ROOT, original_filename)
#         try:
#             tts_original = gTTS(text=text, lang=source_lang)
#             tts_original.save(original_path)
#         except Exception as e:
#             return Response({"error": f"Original audio generation failed: {str(e)}"}, status=500)

#         # Generate translated audio
#         translated_filename = f"translated_{uuid.uuid4()}.mp3"
#         translated_path = os.path.join(settings.MEDIA_ROOT, translated_filename)
#         try:
#             tts_translated = gTTS(text=translated_text, lang=target_lang)
#             tts_translated.save(translated_path)
#         except Exception as e:
#             # Clean up original audio if translated audio fails
#             if os.path.exists(original_path):
#                 os.remove(original_path)
#             return Response({"error": f"Translated audio generation failed: {str(e)}"}, status=500)

#         return Response({
#             "original_audio": f"{settings.MEDIA_URL}{original_filename}",
#             "translated_audio": f"{settings.MEDIA_URL}{translated_filename}",
#             "translated_text": translated_text
#         })

#     except Exception as e:
#         return Response({"error": f"Processing failed: {str(e)}"}, status=500)
    


# @api_view(['POST'])
# @parser_classes([MultiPartParser])
# def image_to_text(request):
#     try:
#         if 'image' not in request.FILES:
#             return Response({"error": "No image file provided"}, status=400)

#         file = request.FILES['image']
#         source_lang = request.data.get('source_lang', 'en')
#         target_lang = request.data.get('target_lang', 'fr')

#         # Open the image
#         image = Image.open(file)
        
#         # Perform OCR to extract text
#         extracted_text = pytesseract.image_to_string(image, lang=source_lang)
        
#         if not extracted_text.strip():
#             return Response({"error": "No readable text found in image"}, status=400)

#         # Translate extracted text
#         translated_text = translate_text_chunked(extracted_text, source_lang, target_lang)

#         return Response({"original_text": extracted_text, "translated_text": translated_text})
#     except Exception as e:
#         return Response({"error": f"Processing failed: {str(e)}"}, status=500)
