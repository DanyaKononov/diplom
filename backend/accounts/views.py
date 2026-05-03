from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import authenticate
from .models import User
from .serializers import UserSerializer, RegisterSerializer

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer

class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user

class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')

        if not old_password or not new_password:
            return Response(
                {'detail': 'Необходимо указать старый и новый пароль'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Проверяем старый пароль
        if not user.check_password(old_password):
            return Response(
                {'detail': 'Неверный текущий пароль'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Проверяем, что новый пароль отличается от старого
        if old_password == new_password:
            return Response(
                {'detail': 'Новый пароль должен отличаться от текущего'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Устанавливаем новый пароль
        user.set_password(new_password)
        user.save()

        return Response(
            {'detail': 'Пароль успешно изменён'},
            status=status.HTTP_200_OK
        )