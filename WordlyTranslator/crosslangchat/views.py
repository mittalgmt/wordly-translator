from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from .serializers import UserSerializer, RegisterSerializer, LoginSerializer
from django.contrib.auth import authenticate
from rest_framework.authentication import TokenAuthentication

class RegisterAPI(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    authentication_classes = [TokenAuthentication]
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
            user = serializer.save()
            token = Token.objects.create(user=user)
            return Response({
                "user": UserSerializer(user).data,
                "token": token.key
            }, status=status.HTTP_201_CREATED)
        except serializers.ValidationError as e:
            return Response({"error": e.detail}, status=status.HTTP_400_BAD_REQUEST)
        
        
class LoginAPI(generics.GenericAPIView):
    serializer_class = LoginSerializer
    authentication_classes = []  # Disable authentication for login
    permission_classes = []      # Allow unauthenticated access
    
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        # Debugging: Print received credentials
        print(f"Login attempt - Username: {username}")
        
        user = authenticate(username=username, password=password)
        
        if user:
            if not user.is_active:
                return Response(
                    {"error": "Account is inactive"}, 
                    status=status.HTTP_401_UNAUTHORIZED
                )
                
            token, _ = Token.objects.get_or_create(user=user)
            print(f"Generated token for {username}: {token.key}")  # Debug
            return Response({
                "user": UserSerializer(user).data,
                "token": token.key
            })
            
        # Check if user exists but password is wrong
        from django.contrib.auth.models import User
        if User.objects.filter(username=username).exists():
            return Response(
                {"error": "Invalid password"}, 
                status=status.HTTP_401_UNAUTHORIZED
            )
            
        return Response(
            {"error": "Invalid credentials"}, 
            status=status.HTTP_401_UNAUTHORIZED
        )

class ProfileAPI(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user