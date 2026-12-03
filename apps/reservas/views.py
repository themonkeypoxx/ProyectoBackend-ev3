from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect, get_object_or_404

from apps.autos.models import Auto
from .forms import ReservaForm
from .models import Reserva


@login_required
def reserva_crear(request, slug):
    auto = get_object_or_404(Auto, slug=slug)

    if not request.user.groups.filter(name='Cliente').exists():
        messages.error(request, "Solo los clientes pueden hacer reservas.")
        return redirect('autos:lista')

    if request.method == 'POST':
        form = ReservaForm(request.POST, auto=auto)
        if form.is_valid():
            reserva = form.save(commit=False)
            reserva.usuario = request.user
            reserva.auto = auto
            reserva.estado = 'pendiente'
            reserva.save()
            messages.success(request, "Reserva creada correctamente.")
            return redirect('reservas:mis_reservas')
    else:
        form = ReservaForm(auto=auto)

    return render(request, 'reservas/reserva_form.html', {'form': form, 'auto': auto})


@login_required
def mis_reservas(request):
    reservas = Reserva.objects.filter(usuario=request.user)
    return render(request, 'reservas/mis_reservas.html', {'reservas': reservas})




##################### DRF #######################
from .serializer import ReservaSerial
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated


######### Leer y crear

@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])
def lista_reservas(request):
    if request.method == 'GET':  
        reservas = Reserva.objects.all()
        serializer = ReservaSerial(reservas, many=True)
        return Response(serializer.data)

    if request.method == 'POST': 
        serializer = ReservaSerial(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)




######## Borrar y editar



@api_view(['GET','PUT','DELETE'])
@permission_classes([IsAuthenticated])
def detalle_reserva(request, pk):
    try:
        reserva = Reserva.objects.get(pk=pk)
    except Reserva.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = ReservaSerial(reserva)
        return Response(serializer.data)

    if request.method == 'PUT':
        serializer = ReservaSerial(reserva, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        reserva.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

