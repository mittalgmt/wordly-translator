# # consumers.py
# from datetime import datetime
# import json
# from channels.generic.websocket import AsyncWebsocketConsumer
# from googletrans import Translator

# class TextRoomConsumer(AsyncWebsocketConsumer):
#     def __init__(self, *args, **kwargs):
#         super().__init__(*args, **kwargs)
#         self.translator = Translator(service_urls=['translate.google.com'])
#         self.room_name = None
#         self.room_group_name = None

#     async def connect(self):
#         try:
#             self.room_name = self.scope['url_route']['kwargs']['room_name']
#             self.room_group_name = f'chat_{self.room_name}'
            
#             await self.channel_layer.group_add(
#                 self.room_group_name,
#                 self.channel_name
#             )
#             await self.accept()
#         except Exception as e:
#             print(f"Connection error: {str(e)}")
#             await self.close()

#     async def disconnect(self, close_code):
#         try:
#             await self.channel_layer.group_discard(
#                 self.room_group_name,
#                 self.channel_name
#             )
#         except Exception as e:
#             print(f"Disconnection error: {str(e)}")

#     async def receive(self, text_data):
#         try:
#             data = json.loads(text_data)
#             message = data.get('text', '')
#             sender = data.get('sender', 'anonymous')
#             target_lang = data.get('lang', 'en').lower()  # Normalize language code
            
#             # Validate language code
#             if len(target_lang) != 2:
#                 target_lang = 'en'

#             # Translation logic
#             translation = self.translator.translate(message, dest=target_lang)
#             translated_text = translation.text if translation else message

#             await self.channel_layer.group_send(
#                 self.room_group_name,
#                 {
#                     'type': 'chat_message',
#                     'original': message,
#                     'translated': translated_text,
#                     'lang': target_lang,
#                     'sender': sender,
#                     'confidence': translation.extra_data.get('confidence', 1.0)
#                 }
#             )

#         except json.JSONDecodeError:
#             await self.send(text_data=json.dumps({
#                 'error': 'Invalid JSON format',
#                 'status': 'error'
#             }))
#         except Exception as e:
#             print(f"Message handling error: {str(e)}")
#             await self.send(text_data=json.dumps({
#                 'error': 'Message processing failed',
#                 'status': 'error'
#             }))

#     async def chat_message(self, event):
#         try:
#             await self.send(text_data=json.dumps({
#                 'type': 'message',
#                 'original': event['original'],
#                 'translated': event['translated'],
#                 'lang': event['lang'],
#                 'sender': event['sender'],
#                 'confidence': event.get('confidence', 1.0),
#                 'timestamp': str(datetime.now().isoformat())
#             }))
#         except Exception as e:
#             print(f"Message sending error: {str(e)}")

# from datetime import datetime
# import json
# from channels.generic.websocket import AsyncWebsocketConsumer
# from googletrans import Translator

# class TextRoomConsumer(AsyncWebsocketConsumer):
#     def __init__(self, *args, **kwargs):
#         super().__init__(*args, **kwargs)
#         self.translator = Translator(service_urls=['translate.google.com'])
#         self.room_name = None
#         self.room_group_name = None

#     async def connect(self):
#         try:
#             self.room_name = self.scope['url_route']['kwargs']['room_name']
#             self.room_group_name = f'chat_{self.room_name}'
            
#             await self.channel_layer.group_add(
#                 self.room_group_name,
#                 self.channel_name
#             )
#             await self.accept()
#         except Exception as e:
#             print(f"Connection error: {str(e)}")
#             await self.close()

#     async def disconnect(self, close_code):
#         try:
#             await self.channel_layer.group_discard(
#                 self.room_group_name,
#                 self.channel_name
#             )
#         except Exception as e:
#             print(f"Disconnection error: {str(e)}")

#     async def receive(self, text_data):
#         try:
#             data = json.loads(text_data)
#             message = data.get('text', '')
#             sender = data.get('sender', 'anonymous')
#             target_lang = data.get('lang', 'en').lower()

#             if len(target_lang) != 2:
#                 target_lang = 'en'

#             # Translate the message
#             translation = self.translator.translate(message, dest=target_lang)
#             translated_text = translation.text if translation else message

#             await self.channel_layer.group_send(
#                 self.room_group_name,
#                 {
#                     'type': 'chat_message',
#                     'original': message,
#                     'translated': translated_text,
#                     'lang': target_lang,
#                     'sender': sender,
#                     'confidence': translation.extra_data.get('confidence', 1.0)
#                 }
#             )

#         except json.JSONDecodeError:
#             await self.send(text_data=json.dumps({
#                 'error': 'Invalid JSON format',
#                 'status': 'error'
#             }))
#         except Exception as e:
#             print(f"Message handling error: {str(e)}")
#             await self.send(text_data=json.dumps({
#                 'error': 'Message processing failed',
#                 'status': 'error'
#             }))

#     async def chat_message(self, event):
#         try:
#             await self.send(text_data=json.dumps({
#                 'type': 'message',
#                 'original': event['original'],     # Plain original message
#                 'translated': event['translated'], 
#                 'lang': event['lang'],
#                 'sender': event['sender'],
#                 'confidence': event.get('confidence', 1.0),
#                 'timestamp': str(datetime.now().isoformat())
#             }))
#         except Exception as e:
#             print(f"Message sending error: {str(e)}")

# consumers.py
# from datetime import datetime
# import json
# from channels.generic.websocket import AsyncWebsocketConsumer
# from googletrans import Translator
# from collections import defaultdict
# from urllib.parse import parse_qs

# class TextRoomConsumer(AsyncWebsocketConsumer):
#     users = defaultdict(dict)  # Track users and their languages: {room: {channel_name: lang}}

#     def __init__(self, *args, **kwargs):
#         super().__init__(*args, **kwargs)
#         self.translator = Translator(service_urls=['translate.google.com'])
#         self.room_name = None
#         self.room_group_name = None
#         self.target_lang = 'en'  # Default language

#     async def connect(self):
#         try:
#             # Get room name from URL route
#             self.room_name = self.scope['url_route']['kwargs']['room_name']
#             self.room_group_name = f'chat_{self.room_name}'

#             # Get language from query parameters
#             query_params = parse_qs(self.scope["query_string"].decode())
#             self.target_lang = query_params.get('lang', ['en'])[0].lower()[:2]

#             # Store user language
#             self.users[self.room_name][self.channel_name] = self.target_lang

#             # Join room group
#             await self.channel_layer.group_add(
#                 self.room_group_name,
#                 self.channel_name
#             )
#             await self.accept()
#         except Exception as e:
#             print(f"Connection error: {str(e)}")
#             await self.close()

#     async def disconnect(self, close_code):
#         try:
#             # Remove user from tracking
#             if self.channel_name in self.users[self.room_name]:
#                 del self.users[self.room_name][self.channel_name]

#             # Leave room group
#             await self.channel_layer.group_discard(
#                 self.room_group_name,
#                 self.channel_name
#             )
#         except Exception as e:
#             print(f"Disconnection error: {str(e)}")

#     async def receive(self, text_data):
#         try:
#             data = json.loads(text_data)
#             message = data.get('text', '').strip()
#             sender = data.get('sender', 'anonymous')

#             if not message:
#                 return

#             # Get all users in the current room
#             room_users = self.users.get(self.room_name, {})
#             sender_channel = self.channel_name

#             for channel_name, target_lang in room_users.items():
#                 try:
#                     if channel_name == sender_channel:
#                         # Send original message to sender
#                         await self.channel_layer.send(channel_name, {
#                             'type': 'chat_message',
#                             'original': message,
#                             'translated': message,
#                             'lang': 'en',
#                             'sender': sender,
#                             'confidence': 1.0
#                         })
#                     else:
#                         # Translate for other users
#                         translation = self.translator.translate(message, dest=target_lang)
#                         translated_text = translation.text if translation else message

#                         await self.channel_layer.send(channel_name, {
#                             'type': 'chat_message',
#                             'original': message,
#                             'translated': translated_text,
#                             'lang': target_lang,
#                             'sender': sender,
#                             'confidence': translation.extra_data.get('confidence', 1.0)
#                         })
#                 except Exception as e:
#                     print(f"Translation error for {target_lang}: {str(e)}")
#                     # Fallback to original message
#                     await self.channel_layer.send(channel_name, {
#                         'type': 'chat_message',
#                         'original': message,
#                         'translated': message,
#                         'lang': 'en',
#                         'sender': sender,
#                         'confidence': 0.0
#                     })

#         except json.JSONDecodeError:
#             await self.send(text_data=json.dumps({
#                 'error': 'Invalid JSON format',
#                 'status': 'error'
#             }))
#         except Exception as e:
#             print(f"Message handling error: {str(e)}")
#             await self.send(text_data=json.dumps({
#                 'error': 'Message processing failed',
#                 'status': 'error'
#             }))

#     async def chat_message(self, event):
#         try:
#             await self.send(text_data=json.dumps({
#                 'type': 'message',
#                 'original': event['original'],
#                 'translated': event['translated'],
#                 'lang': event['lang'],
#                 'sender': event['sender'],
#                 'confidence': event.get('confidence', 1.0),
#                 'timestamp': str(datetime.now().isoformat())
#             }))
#         except Exception as e:
#             print(f"Message sending error: {str(e)}")

from datetime import datetime
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from googletrans import Translator
from collections import defaultdict
from urllib.parse import parse_qs

class TextRoomConsumer(AsyncWebsocketConsumer):
    users = defaultdict(dict)  

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.translator = Translator(service_urls=['translate.google.com'])
        self.room_name = None
        self.room_group_name = None
        self.target_lang = 'en'  # Default language

    async def connect(self):
        try:
            # Get room name from URL route
            self.room_name = self.scope['url_route']['kwargs']['room_name']
            self.room_group_name = f'chat_{self.room_name}'

            # Get language from query parameters
            query_params = parse_qs(self.scope["query_string"].decode())
            self.target_lang = query_params.get('lang', ['en'])[0].lower()[:2]

            # Store user language
            self.users[self.room_name][self.channel_name] = self.target_lang

            # Join room group
            await self.channel_layer.group_add(
                self.room_group_name,
                self.channel_name
            )
            await self.accept()
        except Exception as e:
            print(f"Connection error: {str(e)}")
            await self.close()

    async def disconnect(self, close_code):
        try:
            # Remove user from tracking
            if self.channel_name in self.users[self.room_name]:
                del self.users[self.room_name][self.channel_name]

            # Leave room group
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )
        except Exception as e:
            print(f"Disconnection error: {str(e)}")

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            message = data.get('text', '').strip()
            sender = data.get('sender', 'anonymous')

            if not message:
                return

            # Get all users in the current room
            room_users = self.users.get(self.room_name, {})
            sender_channel = self.channel_name

            for channel_name, target_lang in room_users.items():
                try:
                    if channel_name == sender_channel:
                        # Send original message to sender
                        await self.channel_layer.send(channel_name, {
                            'type': 'chat_message',
                            'original': message,
                            'translated': message,
                            'lang': 'en',
                            'sender': sender,
                            'confidence': 1.0
                        })
                    else:
                        # Translate for other users
                        translation = self.translator.translate(message, dest=target_lang)
                        translated_text = translation.text if translation else message

                        await self.channel_layer.send(channel_name, {
                            'type': 'chat_message',
                            'original': message,
                            'translated': translated_text,
                            'lang': target_lang,
                            'sender': sender,
                            'confidence': translation.extra_data.get('confidence', 1.0)
                        })
                except Exception as e:
                    print(f"Translation error for {target_lang}: {str(e)}")
                    # Fallback to original message
                    await self.channel_layer.send(channel_name, {
                        'type': 'chat_message',
                        'original': message,
                        'translated': message,
                        'lang': 'en',
                        'sender': sender,
                        'confidence': 0.0
                    })

        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'error': 'Invalid JSON format',
                'status': 'error'
            }))
        except Exception as e:
            print(f"Message handling error: {str(e)}")
            await self.send(text_data=json.dumps({
                'error': 'Message processing failed',
                'status': 'error'
            }))

    async def chat_message(self, event):
        try:
            await self.send(text_data=json.dumps({
                'type': 'message',
                'original': event['original'],
                'translated': event['translated'],
                'lang': event['lang'],
                'sender': event['sender'],
                'confidence': event.get('confidence', 1.0),
                'timestamp': str(datetime.now().isoformat())
            }))
        except Exception as e:
            print(f"Message sending error: {str(e)}")