from channels.routing import ProtocolTypeRouter, URLRouter
from django.urls import re_path
from crosslangchat.consumers import TextRoomConsumer  # Make sure this import is correct

websocket_urlpatterns = [
    re_path(r'^ws/(?P<room_name>[^/]+)?/$', TextRoomConsumer.as_asgi()),
]

application = ProtocolTypeRouter({
    'websocket': URLRouter(websocket_urlpatterns),
})
