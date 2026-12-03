import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  HostListener,
  ViewChild,
} from '@angular/core';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { Locations, Participants } from '../services/enums/GuideProgramm';
import { IAdvantages } from '../services/interfaces/IAdvantages';


@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    NgxMaskDirective,
  ],
  providers: [
    provideNgxMask(),
  ],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
  styleUrl: './app.component.scss',
})
export class AppComponent {
  @ViewChild('participantsField')
  private participantsField!: ElementRef<HTMLElement>;
  private locationTouched = false;
  private participantsTouched = false;

  participantsOpen = false;


  companyName: string = 'РумТибет';
  preContentImgUrl: string = '/images/content/programm';
  locations: Locations[] = [...Object.values(Locations)];
  selectedLocation: Locations | null = null;
  selectedParticipants: Participants[] = [];
  participants: Participants[] = [...Object.values(Participants)];
  advantages: IAdvantages[] = [
    {
      id: 0,
      img_url: this.preContentImgUrl + '/guideMan-icon.svg',
      title: 'Опытный гид',
      description:
        'Для современного мира базовый вектор развития предполагает независимые способы реализации соответствующих условий активизации.',
    },
    {
      id: 1,
      img_url: this.preContentImgUrl + '/shield-icon.svg',
      title: 'Безопасный поход',
      description:
        'Для современного мира базовый вектор развития предполагает независимые способы реализации соответствующих условий активизации.',
    },
    {
      id: 2,
      img_url: this.preContentImgUrl + '/priceTag-icon.svg',
      title: 'Лояльные цены',
      description:
        'Для современного мира базовый вектор развития предполагает независимые способы реализации соответствующих условий активизации.',
    },
  ];
  searchForm = new FormGroup({
    date: new FormControl<string | null>(null, [
      Validators.required,
      validDateValidator,
    ]),
  });

  onLocationChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedLocation = value ? (value as Locations) : null;
  }

  toggleParticipants(): void {
    this.participantsOpen = !this.participantsOpen;
  }

  markLocationTouched(): void {
    this.locationTouched = true;
  }

  onParticipantsChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedParticipants = Array.from(select.selectedOptions).map(
      (option) => option.value as Participants,
    );
  }

  onParticipantsBlur(): void {
    this.participantsOpen = false;
    this.participantsTouched = true;
  }

  get participantsLabel(): string {
    return this.selectedParticipants.join(', ');
  }


  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.participantsOpen) return;
    const field = this.participantsField?.nativeElement;
    if (field && !field.contains(event.target as Node)) {
      this.participantsOpen = false;
      this.participantsTouched = true;
    }
  }



  private get isLocationEmpty(): boolean {
    const v = this.selectedLocation as unknown;
    if (v == null) return true;
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v === 'string') return v.trim() === '';
    return false;
  }

  get isFormValid(): boolean {
    return (
      this.searchForm.valid &&
      !this.isLocationEmpty &&
      Array.isArray(this.selectedParticipants) &&
      this.selectedParticipants.length > 0
    );
  }

  get isDateInvalid(): boolean {
    const c = this.searchForm.controls.date;
    return c.invalid && (c.dirty || c.touched);
  }

  get isLocationInvalid(): boolean {
    return this.isLocationEmpty && this.locationTouched;
  }

  get isParticipantsInvalid(): boolean {
    return (
      (!Array.isArray(this.selectedParticipants) ||
        this.selectedParticipants.length === 0) &&
      this.participantsTouched
    );
  }

  onSubmit() {
    if (!this.isFormValid) return;

    const payload = {
      date: this.searchForm.controls.date.value,
      location: this.selectedLocation,
      participants: this.selectedParticipants,
    };

    console.log(payload);
  }
}

export function validDateValidator(control: AbstractControl): ValidationErrors | null {
  const value: string | null = control.value;
  if (!value) return null;
  if (value.length !== 10) return { invalidDate: true };

  const [d, m, y] = value.split('.').map(Number);
  const date = new Date(y, m - 1, d);
  const isValid =
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d;

  return isValid ? null : { invalidDate: true };
}
